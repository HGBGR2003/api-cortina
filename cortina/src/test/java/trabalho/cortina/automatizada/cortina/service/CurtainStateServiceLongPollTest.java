package trabalho.cortina.automatizada.cortina.service;

import org.junit.jupiter.api.Test;
import trabalho.cortina.automatizada.cortina.domain.CurtainAction;

import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

class CurtainStateServiceLongPollTest {

    @Test
    void primeiraRequisicaoRespondeNaHora() throws Exception {
        CurtainStateService service = new CurtainStateService();
        long t0 = System.currentTimeMillis();
        String cmd = service.awaitHwCommand(2000);
        assertTrue(System.currentTimeMillis() - t0 < 300);
        assertTrue(cmd.contains("T=S"));
    }

    @Test
    void semComandoNovoSeguraAteOTimeout() throws Exception {
        CurtainStateService service = new CurtainStateService();
        service.awaitHwCommand(0);
        long t0 = System.currentTimeMillis();
        service.awaitHwCommand(500);
        assertTrue(System.currentTimeMillis() - t0 >= 450);
    }

    @Test
    void pararLiberaARequisicaoRetidaImediatamente() throws Exception {
        CurtainStateService service = new CurtainStateService();
        service.applyCommand(CurtainAction.OPEN);
        assertTrue(service.awaitHwCommand(0).contains("T=O"));

        ExecutorService exec = Executors.newSingleThreadExecutor();
        try {
            long t0 = System.currentTimeMillis();
            Future<String> pending = exec.submit(() -> service.awaitHwCommand(5000));
            Thread.sleep(200);
            service.applyCommand(CurtainAction.STOP);
            String cmd = pending.get(1, TimeUnit.SECONDS);
            long elapsed = System.currentTimeMillis() - t0;
            assertTrue(cmd.contains("T=S"), cmd);
            assertTrue(elapsed < 1000, "demorou " + elapsed + " ms");
        } finally {
            exec.shutdownNow();
        }
    }
}
