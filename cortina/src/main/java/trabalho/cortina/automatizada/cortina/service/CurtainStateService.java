package trabalho.cortina.automatizada.cortina.service;

import org.springframework.stereotype.Service;
import trabalho.cortina.automatizada.cortina.domain.*;

import java.time.Instant;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class CurtainStateService {

    private final AtomicReference<CurtainDesiredState> desired =
        new AtomicReference<>(CurtainDesiredState.defaultState());

    private final AtomicReference<TelemetrySnapshot> telemetry =
        new AtomicReference<>(TelemetrySnapshot.offline());

    // --- Long-polling do hardware ---
    // version sobe a cada comando/configuracao nova vinda da pagina.
    // lastSentVersion guarda a ultima versao entregue ao Arduino.
    private final Object commandLock = new Object();
    private long version = 0;
    private long lastSentVersion = -1;

    private void notifyCommandChanged() {
        synchronized (commandLock) {
            version++;
            commandLock.notifyAll();
        }
    }

    /**
     * Segura a requisicao do Arduino ate existir um comando novo ou ate maxWaitMs.
     * Se ja existe comando ainda nao entregue, responde na hora.
     */
    public String awaitHwCommand(long maxWaitMs) throws InterruptedException {
        synchronized (commandLock) {
            long deadline = System.currentTimeMillis() + maxWaitMs;
            while (version == lastSentVersion) {
                long remaining = deadline - System.currentTimeMillis();
                if (remaining <= 0) {
                    break;
                }
                commandLock.wait(remaining);
            }
            lastSentVersion = version;
            return buildHwCommand();
        }
    }

    // --- Desired state mutators ---

    public void applyCommand(CurtainAction action) {
        desired.updateAndGet(s -> s.withAction(action));
        HardwareState nextState = switch (action) {
            case OPEN -> HardwareState.OPENED;
            case CLOSE -> HardwareState.CLOSED;
            case STOP -> HardwareState.STOPPED;
        };
        telemetry.updateAndGet(t -> new TelemetrySnapshot(
            nextState, t.luminosity(), t.limitOpen(), t.limitClose(), t.online(), t.lastSync()
        ));
        notifyCommandChanged();
    }

    public void applyModeConfig(CurtainMode mode, AutoRule rule, int threshold) {
        desired.updateAndGet(s -> s.withAutoConfig(mode, rule, threshold));
        if (mode == CurtainMode.AUTO) {
            telemetry.updateAndGet(t -> {
                if (!t.online() || t.currentState() == HardwareState.UNKNOWN) {
                    HardwareState resolved = resolveAutoState(t.luminosity(), rule, threshold);
                    return new TelemetrySnapshot(
                        resolved, t.luminosity(), t.limitOpen(), t.limitClose(), t.online(), t.lastSync()
                    );
                }
                return t;
            });
        }
        notifyCommandChanged();
    }

    // --- Telemetry updater (called by HW sync) ---

    public void updateTelemetry(int ldr, boolean limitOpen, boolean limitClose, HardwareState state) {
        TelemetrySnapshot snap = new TelemetrySnapshot(state, ldr, limitOpen, limitClose, true, Instant.now());
        telemetry.set(snap);
    }

    // --- Readers ---

    public CurtainDesiredState getDesired() {
        return desired.get();
    }

    public TelemetrySnapshot getTelemetry() {
        TelemetrySnapshot snap = telemetry.get();
        CurtainDesiredState d = desired.get();
        if (d.mode() == CurtainMode.AUTO && snap.currentState() == HardwareState.UNKNOWN) {
            HardwareState resolved = resolveAutoState(snap.luminosity(), d.autoRule(), d.lightThreshold());
            return new TelemetrySnapshot(
                resolved, snap.luminosity(), snap.limitOpen(), snap.limitClose(), snap.online(), snap.lastSync()
            );
        }
        return snap;
    }

    private HardwareState resolveAutoState(int luminosity, AutoRule rule, int threshold) {
        boolean bright = luminosity > threshold;
        boolean shouldOpen = (rule == AutoRule.STANDARD) ? bright : !bright;
        return shouldOpen ? HardwareState.OPENED : HardwareState.CLOSED;
    }

    // Build the compact command string for the hardware
    public String buildHwCommand() {
        CurtainDesiredState d = desired.get();
        String m = d.mode() == CurtainMode.AUTO ? "A" : "M";
        String r = d.autoRule() == AutoRule.STANDARD ? "S" : "I";
        String t = switch (d.targetAction()) {
            case OPEN  -> "O";
            case CLOSE -> "C";
            case STOP  -> "S";
        };
        return "CMD:M=%s,R=%s,T=%s,TH=%d\n".formatted(m, r, t, d.lightThreshold());
    }
}
