import { defineConfig } from "orval"

export default defineConfig({
  seecraft: {
    input: {
      target: "../api/openapi.yaml",
    },
    output: {
      target: "src/shared/api/generated/seecraft.ts",
      schemas: "src/shared/api/generated/model",
      client: "react-query",
      mode: "split",
      clean: true,
      override: {
        mutator: {
          path: "src/shared/api/http-client.ts",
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
