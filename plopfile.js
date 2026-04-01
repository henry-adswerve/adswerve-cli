const fs = require('fs');
const path = require('path');
const kebabCase = require('lodash.kebabcase');
const escapeQuotes = require('escape-quotes');
const inquirerRecursive = require('inquirer-recursive');

const getDate = () => {
  const today = new Date();
  let dd = today.getDate();
  let mm = today.getMonth() + 1;
  const yyyy = today.getFullYear();

  if (dd < 10) dd = '0' + dd;
  if (mm < 10) mm = '0' + mm;

  return mm + '/' + dd + '/' + yyyy;
};

const cwd = process.cwd();

const clients = {
  mm: { name: 'Medical Mutual of Ohio' },
};

const validURL = (str) => {
  const pattern = new RegExp('^(https?:\\/\\/)?' + // protocol
    '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
    '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
    '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
    '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
    '(\\#[-a-z\\d_]*)?$', 'i'); // fragment locator
  return !!pattern.test(str);
}

module.exports = (plop) => {
  plop.setHelper('noDash', (text) => text.replace(/-/g, ''))
  plop.setPrompt('recursive', inquirerRecursive);
  plop.setGenerator('ads-test', {
    description: 'Create a new ads test',

    prompts: [
      {
        type: 'list',
        name: 'client',
        message: 'Which client are you building this test for?',
        choices: () => {
          const choices = Object.keys(clients).map((key) => ({
            name: clients[key].name,
            value: key,
          }));
          choices.push({ name: 'None of the above...', value: 'generic' });
          return choices;
        },
      },
      {
        type: 'input',
        name: 'jira',
        message: 'JIRA/Asana task URL (optional)',
        validate: (input) => {
          if (!input || validURL(input)) {
            return true;
          }
          return 'Something doesn\'t look right with that URL 🤔';
        },
      },
      {
        type: 'input',
        name: 'testLabel',
        message: (a) => `What is the test's label? (Ex: '${a.client}-12')`,
      },
      {
        type: 'input',
        name: 'testName',
        message: 'What is the test name (e.g., Restaurant Locator)?',
      },
      {
        type: 'recursive',
        name: 'variations',
        message: 'Add a variation?',
        default: 'Y',
        prompts: [
          {
            message: 'What is the name of this variation?',
            name: 'name',
            validate: (input, answers) => (input ? true : 'Variation name is required'),
          },
        ],
      },
    ],

    actions: (data) => {
      let variations = [];
    
      // Automatically add the control variation (v0)
      variations.push({ name: 'Control', label: 'v0' });
    
      // Ensure variations is always treated as an array
      if (Array.isArray(data.variations)) {
        data.variations.forEach((variation, i) => {
          variations.push({ name: variation.name, label: `v${i + 1}` });
        });
      }
    
      const testModule = data.testLabel.split('-').join('').toLowerCase();
      const scriptExt = process.env.SF_TPL;
      
      // Fetch the measurement ID for the selected client
      const measurementId = clients[data.client]?.measurementId || '';
    
      let actions = [
        {
          type: 'add',
          path: path.join(cwd, '{{testLabel}}/README.md'),
          templateFile: 'templates/README.md',
          data: {
            jira: data.jira,
            variations: data.variations,
          },
        },
      ];
    
      // Generate code.js and style.scss for each variation
      variations.forEach(({ name: vName, label: vNum }) => {
        actions.push(
          {
            type: 'add',
            path: path.join(cwd, '{{testLabel}}/' + vNum + '-' + kebabCase(vName) + `/src/code.${scriptExt || 'js'}`),
            templateFile: 'templates/boilerplate.hbs',
            data: {
              typescript: scriptExt === 'ts',
              name: 'YOUR NAME HERE',
              date: getDate(),
              variation: vNum,
              variationCount: data.variations.length - 1,
              'v-name': escapeQuotes(vName),
              'test-module': testModule,
              client: data.client,
              testName: escapeQuotes(data.testName),
              measurementId,
            },
          },
          {
            type: 'add',
            path: path.join(cwd, '{{testLabel}}/' + vNum + '-' + kebabCase(vName) + `/src/style.scss`),
            templateFile: 'templates/style.scss', // Add a variation-specific SCSS template
            data: {
              'v-name': escapeQuotes(vName),
            },
          }
        );
      });
    
      return actions;
    },
  });
};
