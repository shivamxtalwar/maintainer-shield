import * as core from '@actions/core';
import * as github from '@actions/github';
import OpenAI from 'openai';

async function run() {
  try {
    const githubToken = core.getInput('github-token');
    const openaiKey = core.getInput('openai-api-key');

    if (!githubToken || !openaiKey) {
      throw new Error('bruh you forgot to add the github-token or openai-api-key inputs');
    }

    const octokit = github.getOctokit(githubToken);
    const context = github.context;

    // don't run on edits, only on brand new issues
    if (context.eventName !== 'issues' || context.payload.action !== 'opened') {
      console.log('not an issue opening event, skipping. we only care about new stuff.');
      return;
    }

    const issueTitle = context.payload.issue.title;
    const issueBody = context.payload.issue.body || '';
    const issueNumber = context.payload.issue.number;

    console.log(`analyzing issue #${issueNumber}: ${issueTitle}`);

    const openai = new OpenAI({ apiKey: openaiKey });

    // this is a hacky prompt for the MVP but it works surprisingly well lol
    const prompt = `
      you are maintainer-shield, an AI assistant for an open source repo.
      a user just opened this issue:
      Title: ${issueTitle}
      Body: ${issueBody}
      
      write a friendly, human-sounding response. if it sounds like a bug, ask for a reproduction repo.
      if it sounds like a feature request, thank them and say the core team will check it out.
      keep it super brief and chill. don't sound like a robot.
    `;

    const aiResponse = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
    });

    const replyMessage = aiResponse.choices[0].message.content;

    // blast the comment back to github
    await octokit.rest.issues.createComment({
      owner: context.repo.owner,
      repo: context.repo.repo,
      issue_number: issueNumber,
      body: replyMessage + '\n\n---\n*🤖 beep boop. I am an AI bot helping the maintainers triage issues. let me know if I messed up!*'
    });

    console.log('successfully posted AI response. nice.');

  } catch (error) {
    core.setFailed(`action crashed: ${error.message}`);
  }
}

run();
