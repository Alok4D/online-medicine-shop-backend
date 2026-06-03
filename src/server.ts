
import http, { Server } from "http";
import app from "./app";
import config from "./app/config";
import { checkAndResetExpiredDiscounts } from "./app/utils/discountCron";
import { seedAdmin } from "./app/utils/seedAdmin";

async function bootstrap() {
    let server: Server;

    try {

        server = http.createServer(app);

        server.listen(config.port, () => {
            console.log(`🚀 Server is running on http://localhost:${config.port}`);
        });

        // Run check for expired discounts every hour
        setInterval(async () => {
            console.log("Checking for expired discounts...");
            await checkAndResetExpiredDiscounts();
        }, 1000 * 60 * 60);

        // Also check on startup
        await checkAndResetExpiredDiscounts();

        const exitHandler = () => {
            if (server) {
                server.close(() => {
                    console.log("Server closed gracefully.");
                    process.exit(1);
                });
            } else {
                process.exit(1);
            }
        };

        process.on("unhandledRejection", (error) => {
            console.log("Unhandled Rejection detected, shutting down...");
            console.error(error);
            exitHandler();
        });

        process.on("SIGTERM", exitHandler);
        process.on("SIGINT", exitHandler);

    } catch (error) {
        console.error("Error during server startup:", error);
        process.exit(1);
    }
}

(async () => {
    await bootstrap()
    await seedAdmin()
}
)();
