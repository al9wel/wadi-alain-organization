import { useMutation, useQueryClient } from "@tanstack/react-query";
import { userApi } from "../../api/userApi";

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FormData) => userApi.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["users", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
  });
};
