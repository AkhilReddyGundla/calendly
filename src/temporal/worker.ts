import { NativeConnection } from "@temporalio/worker";
import { NativeWorker, Worker } from "@temporalio/worker/lib/worker";
import { TEMPORAL_ADDRESS, TEMPORAL_NAMESPACE, TEMPORAL_TASK_QUEUE } from "../config/env";
import * as activities from "./activities/index.js"
import { fileURLToPath } from "node:url";


const run = async()=>{
    const connection = await NativeConnection.connect({
        address: TEMPORAL_ADDRESS,
    });

    const worker = await Worker.create({
        connection,
        namespace: TEMPORAL_NAMESPACE,
        taskQueue: TEMPORAL_TASK_QUEUE,
        activities,
        workflowsPath: fileURLToPath(new URL('./workflows/index.ts', import.meta.url)),
    })
    console.log(`[TEMPORAL]. Worker started running for task queue: ${TEMPORAL_TASK_QUEUE}`);
    await worker.run();
}

run().catch((error)=>{
    console.log('[TEMPORAL] Error in starting in workflow', error);
    process.exit(1);
})