/* Generate the CSS custom properties configured in Publii's theme panel. */
var generateThemeVariables = function (params) {
   return `
      :root {
         --content-width: ${params.contentWidth};
         --primary: ${params.primaryColor};
         --primary-dark: ${params.primaryDarkColor};
         --accent: ${params.accentColor};
         --surface: ${params.surfaceColor};
         --text: ${params.textColor};
      }
   `;
};

module.exports = generateThemeVariables;
