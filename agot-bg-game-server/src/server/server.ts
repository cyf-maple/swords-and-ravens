import {Server} from "ws";
import GlobalServer from "./GlobalServer";
import * as dotenv from "dotenv";
import * as Sentry from "@sentry/node";
import LiveWebsiteClient from "./website-client/LiveWebsiteClient";
import LocalWebsiteClient from "./website-client/LocalWebsiteClient";
dotenv.config();

// Setup Sentry
if (process.env.SENTRY_DSN) {
    const SENTRY_DSN = process.env.SENTRY_DSN;
    Sentry.init({dsn: SENTRY_DSN});
}

const wsServer = new Server({port: parseInt(process.env.PORT || "5000")});

const globalServer = new GlobalServer(
    wsServer, process.env.MASTER_API_ENABLED != null ? new LiveWebsiteClient() : new LocalWebsiteClient(),
    process.env.MASTER_API_ENABLED == null
);
globalServer.start();
globalServer.runBackgroundTasks();