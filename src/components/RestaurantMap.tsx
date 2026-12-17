"use client";

import { Map } from "./Map";

export function RestaurantMap({ lat, lng, name }: { lat: number; lng: number; name: string }) {
  return (
    <div style={{ height: 360 }}>
      <Map center={{ lat, lng }} markers={[{ id: 1, lat, lng, title: name, tone: "plain" }]} zoom={17} ariaLabel={`Map showing ${name}`} />
    </div>
  );
}
