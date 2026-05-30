import { app } from './app';
import { configuration } from './utils/configuration';
import { __prod__ } from './utils/contants';
import { startDevinPoller } from './jobs/devinPoller';
import { startGitHubPoller } from './jobs/githubPoller';

const port = configuration.port;

app.listen(port, () => {
  console.log(`~~~~ Server Started ~~~~`);
  if (!__prod__) {
    console.log(`**** VISIT: http://localhost:${port} ****`);
  }

  // Start background pollers
  startGitHubPoller();
  startDevinPoller();
});
