import type { Route } from "../router";
import { authRoutes } from "./auth";
import { destinationRoutes } from "./destinations";

export const routes: Route[] = [...authRoutes, ...destinationRoutes];
