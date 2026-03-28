import { inngest } from "./client";
import { prisma } from "../config/db";
import { runSeatAllocation } from "../services/allocation.service";

// Function: Trigger seat allocation when exam is created or manually triggered
export const performSeatAllocation = (inngest.createFunction as any)(
  { id: "allocate-seats" },
  { event: "exam/allocation.trigger" },
  async ({ event, step }: any) => {
    const { examId } = event.data;

    // Run custom allocation service function
    const result = await step.run("Run Allocation Engine", async () => {
      const stats = await runSeatAllocation(examId);
      return stats;
    });

    // Mock Email sending step
    await step.run("Send Student Emails", () => {
      console.log(`Simulating mock emails to students assigned to Exam ${examId}...`);
      return true;
    });

    await step.run("Send Invigilator Emails", () => {
      console.log(`Simulating mock emails to invigilators assigned to Exam ${examId}...`);
      return true;
    });

    return { success: true, stats: result };
  }
);
