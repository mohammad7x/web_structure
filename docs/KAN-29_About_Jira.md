# KAN-29: About Jira

This document provides a brief overview of Jira, its purpose, and how our development workflow integrates with it.

## What is Jira?

**Jira** is a widely-used project management and issue-tracking tool developed by Atlassian. Originally designed for bug tracking, it has evolved into a powerful platform for Agile project management, supporting methodologies like Scrum and Kanban.

In this project, we use Jira to plan, track, and release software features, bug fixes, and documentation updates.

## Key Concepts in Jira

1. **Projects**: A collection of issues sharing a common context or goal. For our project, issues are prefixed with a unique identifier (e.g., `KAN`).
2. **Issues**: The individual pieces of work that need to be completed. Issues can be of different types:
   - **Story**: A feature or user-facing requirement.
   - **Bug**: A defect or problem in the software.
   - **Task**: Generic work (e.g., system configuration, documentation).
   - **Sub-task**: A smaller, broken-down part of an issue.
3. **Boards**: Visual representations of the workflow (Scrum or Kanban boards). Columns typically represent stages of completion, such as:
   - *To Do*
   - *In Progress*
   - *In Review*
   - *Done*
4. **Workflows**: The sequence of states an issue goes through from creation to completion.

## Git Integration

Every task in Jira is assigned a unique key (such as `KAN-29`). To automatically link development work to the corresponding Jira ticket:
- Include the Jira issue key at the beginning of all commit messages.
- **Example**: `KAN-29: Add documentation for Jira workflow`

This enables traceablity across design, implementation, and deployment, allowing stakeholders to see code changes directly inside the Jira ticket.
