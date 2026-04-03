import { useQuery } from "@tanstack/react-query";
import { getApprovedUniversities } from "../../api/university/universityApi";

export const useApprovedUniversities = () =>
  useQuery({
    queryKey: ["universities", "approved"],
    queryFn: getApprovedUniversities,
  });
