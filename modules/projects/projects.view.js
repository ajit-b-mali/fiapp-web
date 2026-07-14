import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';

export default {
  render() {
    return `<div id="project-dashboard">Loading...</div>`;
  },
  
  async init(router) {
    const Backend = new ServerTarget('ProjectManager');

    // Chain multiple calls into a single HTTP request!
    const results = await Backend.batch()
      .add('projects', 'getProjectsList', { limit: 10 })
      .add('stats', 'getStatusTabCounts', {})
      .add('users', 'getActiveEmployees', {})
      .execute();

    if (results) {
      // The backend will return an object mapped to your IDs:
      // { projects: [...], stats: {...}, users: [...] }
      
      console.log("Projects:", results.projects);
      console.log("Stats:", results.stats);
      
      document.getElementById('project-dashboard').innerHTML = `
        <h2>Loaded ${results.projects.length} projects!</h2>
      `;
    }
  }
};