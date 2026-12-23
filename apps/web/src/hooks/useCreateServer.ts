import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

interface CreateServerInput {
  planId: number;
  hostname: string;
}

export function useCreateServer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ planId, hostname }: CreateServerInput) =>
      api.createServer(planId, hostname),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["servers"] });
    },
  });
}