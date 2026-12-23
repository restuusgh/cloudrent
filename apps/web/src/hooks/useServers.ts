import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useServers() {
  return useQuery({
    queryKey: ["servers"],
    queryFn: api.getServers,
  });
}