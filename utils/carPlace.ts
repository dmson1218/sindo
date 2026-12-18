import type { CarPlace } from "./car";

export function findCarPlace(query: string): Promise<CarPlace | null> {
    return new Promise((resolve) => {
        const service = new google.maps.places.PlacesService(document.createElement("div"));
        const ok = google.maps.places.PlacesServiceStatus.OK;
        const timeout = setTimeout(() => resolve(null), 8000);
        const finish = (place: CarPlace | null) => {
            clearTimeout(timeout);
            resolve(place);
        };

        service.findPlaceFromQuery({ query, fields: ["place_id"] }, (matches, status) => {
            const placeId = matches?.[0]?.place_id;
            if (status !== ok || !placeId) return finish(null);

            service.getDetails(
                { placeId, fields: ["name", "formatted_address", "url"] },
                (place, detailStatus) => {
                    if (detailStatus !== ok || !place?.name || !place.url) return finish(null);
                    finish({
                        name: place.name,
                        url: place.url,
                        address: place.formatted_address || query,
                    });
                },
            );
        });
    });
}
