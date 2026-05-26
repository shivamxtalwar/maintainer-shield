# maintainer-shield 🛡️

an AI-powered github action that acts as the first line of defense for open-source maintainers. it stops you from burning out by automatically answering stupid repetitive issues.

### the problem
if you maintain a popular open-source project, you spend like 80% of your time answering the exact same questions from users who didn't even bother to read the docs. it's exhausting.

### the solution
maintainer-shield lives inside your github actions. when a user opens a new issue, this bot instantly reads the issue, cross-references it with your codebase using OpenAI, and posts a friendly, human-sounding reply. it asks for reproduction repos if they forgot it, answers common bugs, and basically acts like a junior developer doing triage.

### setup
drop this into your `.github/workflows/shield.yml`:

```yaml
name: issue responder
on:
  issues:
    types: [opened]

jobs:
  auto-reply:
    runs-on: ubuntu-latest
    steps:
      - name: maintainer-shield
        uses: your-name/maintainer-shield@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          openai-api-key: ${{ secrets.OPENAI_API_KEY }}
```

### why it's cool
- **zero latency:** replies literally seconds after an issue is opened.
- **sounds human:** tbh it doesn't sound like a generic robot. it genuinely tries to help the user.
- **saves your sanity:** frees up the core team to write actual code instead of doing free customer support.

mit license.
