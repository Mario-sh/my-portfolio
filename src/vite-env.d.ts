/// <reference types="vite/client" />

declare module "virtual:github-contributions" {
  const data: import("../tools/github-plugin").Contributions | null;
  export default data;
}
