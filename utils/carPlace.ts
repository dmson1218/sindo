import type { CarPlace } from "./car";

type PlaceFields = Pick<google.maps.places.Place, "displayName" | "formattedAddress" | "googleMapsURI">;
type TextSearch = (
    request: google.maps.places.SearchByTextRequest,
) => Promise<{ places: PlaceFields[] }>;

export async function findCarPlace(
    query: string,
    search: TextSearch = request => google.maps.places.Place.searchByText(request),
): Promise<CarPlace | null> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<null>(resolve => {
        timer = setTimeout(() => resolve(null), 8000);
    });

    try {
        const response = await Promise.race([
            search({
                textQuery: query,
                fields: ["displayName", "formattedAddress", "googleMapsURI"],
                maxResultCount: 1,
            }),
            timeout,
        ]);
        const place = response?.places[0];
        if (!place?.displayName || !place.googleMapsURI) return null;

        return {
            name: place.displayName,
            address: place.formattedAddress || query,
            url: place.googleMapsURI,
        };
    } finally {
        clearTimeout(timer);
    }
}
