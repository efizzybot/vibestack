import type { RouterContextWithApi } from "everything-dev/ui/types";
import type { ContractType } from "../src/contract";

export interface ApiClient {
  counter: ContractType;
}

export interface RouterContext extends RouterContextWithApi<ApiClient> {}
