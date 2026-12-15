import { proxyActivities } from "@temporalio/workflow";
import type * as activites from "../activities/index.js"


const activityHandle = proxyActivities<typeof activites>({
    retry: {maximumAttempts: 3},
    startToCloseTimeout: '3minutes',
})

export const {sendBookingConfirmationActivity} = activityHandle;

export const sendBookingConfirmationMailWorkflow = async(bookingId: number)=>{
    await sendBookingConfirmationActivity(bookingId);
}