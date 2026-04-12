import { defineConfig } from "orval"

export default defineConfig({
  seecraft: {
    input: {
      target: "./openapi.yaml",
    },
    output: {
      target: "../web/src/shared/api/generated/seecraft.ts",
      schemas: "../web/src/shared/api/generated/model",
      client: "react-query",
      mode: "split",
      clean: true,
      override: {
        mutator: {
          path: "../web/src/shared/api/http-client.ts",
          name: "customInstance",
        },
        query: {
          useQuery: true,
          useMutation: true,
          useInfinite: false,
        },
      },
    },
  },
})
