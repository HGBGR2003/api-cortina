package trabalho.cortina.automatizada.cortina.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import trabalho.cortina.automatizada.cortina.domain.HardwareState;
import trabalho.cortina.automatizada.cortina.service.CurtainStateService;

@RestController
@RequestMapping("/api/v1/hw")
public class HardwareSyncController {

    private static final Logger log = LoggerFactory.getLogger(HardwareSyncController.class);
    private final CurtainStateService service;

    // Tempo maximo que a API segura a requisicao do Arduino esperando comando novo.
    // Precisa ser menor que ESP_HTTP_TIMEOUT_MS do firmware.
    @Value("${app.hw.long-poll-ms:2000}")
    private long longPollMs;

    public HardwareSyncController(CurtainStateService service) {
        this.service = service;
    }

    /**
     * Endpoint compacto de sincronizacao do Arduino/ESP-01 com long-polling.
     * Query params: ldr=512&lo=0&lc=0&st=STOPPED
     * Resposta: CMD:M=A,R=S,T=S,TH=700
     * Se nao ha comando novo, a resposta fica retida ate chegar um (ex.: PARAR)
     * ou ate app.hw.long-poll-ms, entregando o comando quase instantaneamente.
     */
    @GetMapping("/sync")
    public ResponseEntity<String> sync(
        @RequestParam(defaultValue = "0") int ldr,
        @RequestParam(defaultValue = "0") int lo,
        @RequestParam(defaultValue = "0") int lc,
        @RequestParam(defaultValue = "UNKNOWN") String st
    ) {
        HardwareState state;
        try {
            state = HardwareState.valueOf(st.toUpperCase());
        } catch (IllegalArgumentException e) {
            state = HardwareState.UNKNOWN;
        }

        service.updateTelemetry(ldr, lo == 1, lc == 1, state);

        String cmd;
        try {
            cmd = service.awaitHwCommand(longPollMs);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            cmd = service.buildHwCommand();
        }
        log.info("[HW] GET /sync ldr={} lo={} lc={} st={} -> resp={}", ldr, lo, lc, state, cmd.trim());

        return ResponseEntity.ok()
            .contentType(MediaType.TEXT_PLAIN)
            .body(cmd);
    }
}
