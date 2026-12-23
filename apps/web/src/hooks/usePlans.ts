import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

export function usePlans() {
  return useQuery({
    queryKey: ["plans"],
    queryFn: api.getPlans,
  });
}