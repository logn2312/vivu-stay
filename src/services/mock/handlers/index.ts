import type { Route } from "../router";
import { authRoutes } from "./auth";
import { destinationRoutes } from "./destinations";
import { myBookingRoutes } from "./myBookings";
import { reviewRoutes } from "./reviews";
import { wishlistRoutes } from "./wishlist";

export const routes: Route[] = [...authRoutes, ...destinationRoutes, ...wishlistRoutes, ...reviewRoutes, ...myBookingRoutes];
