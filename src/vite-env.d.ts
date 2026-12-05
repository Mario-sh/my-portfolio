/// <reference types="vite/client" />

declare module "virtual:github-contributions" {
  const data: import("../api/github-contributions").Contributions | null;
  export default data;
}
