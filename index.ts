import { stepCountIs, streamText } from "ai";
import { google } from "@ai-sdk/google";
import { SYSTEM_PROMPT } from "./prompts";
import { 
  getFileChangesInDirectoryTool, 
  generateCommitMessageTool, 
  writeReviewToMarkdownTool,
  getGitInfoTool 
} from "./tools";

const codeReviewAgent = async (prompt: string) => {
  let reviewContent = "";
  
  const result = streamText({
    model: google("models/gemini-2.5-flash"),
    prompt,
    system: SYSTEM_PROMPT,
    tools: {
      getFileChangesInDirectoryTool: getFileChangesInDirectoryTool,
      generateCommitMessageTool: generateCommitMessageTool,
      writeReviewToMarkdownTool: writeReviewToMarkdownTool,
      getGitInfoTool: getGitInfoTool,
    },
    stopWhen: stepCountIs(10),
  });

  // Capture the review content while streaming
  for await (const chunk of result.textStream) {
    reviewContent += chunk;
    process.stdout.write(chunk);
  }

  return {
    reviewContent,
    toolCalls: result.toolCalls,
    result
  };
};

// Enhanced example usage with multiple capabilities
const runCodeReviewWithFeatures = async () => {
  console.log("🔍 Starting Enhanced Code Review Agent...\n");
  
  // Main code review with all features
  await codeReviewAgent(
    `Review the code changes in '../my-agent' directory. 
    
    Please:
    1. First, get the git repository information to understand the current state
    2. Review the code changes file by file with detailed feedback
    3. Generate a suitable commit message based on the changes found
    4. Save the complete review to a markdown file named 'code-review-${new Date().toISOString().split('T')[0]}.md'
    
    Focus on correctness, maintainability, security, and best practices.`
  );
  
  console.log("\n✅ Code review process completed!");
};

// Alternative: Simple commit message generation only
const generateCommitOnly = async (directory: string) => {
  console.log("📝 Generating commit message only...\n");
  
  await codeReviewAgent(
    `Analyze the code changes in '${directory}' directory and generate an appropriate conventional commit message. Use the generateCommitMessageTool to create the commit message based on what you find.`
  );
};

// Alternative: Review and save to custom file
const reviewAndSave = async (directory: string, outputFile?: string) => {
  console.log("🔍 Reviewing code and saving to markdown...\n");
  
  const fileName = outputFile || `code-review-${new Date().toISOString().split('T')[0]}.md`;
  
  await codeReviewAgent(
    `Review the code changes in '${directory}' directory with detailed analysis. 
    After completing the review, save it to a markdown file named '${fileName}' using the writeReviewToMarkdownTool.`
  );
};

// Quick review (your original approach)
const quickReview = async (directory: string) => {
  await codeReviewAgent(
    `Review the code changes in '${directory}' directory, make your reviews and suggestions file by file`
  );
};

// Main execution - choose your preferred mode
if (import.meta.main) {
  // Option 1: Full enhanced review with all features (RECOMMENDED)
  await runCodeReviewWithFeatures();
  
  // Option 2: Just generate commit message
  // await generateCommitOnly('../my-agent');
  
  // Option 3: Review and save to specific file
  // await reviewAndSave('../my-agent', 'my-custom-review.md');
  
  // Option 4: Quick review (your original approach)
  // await quickReview('../my-agent');
}