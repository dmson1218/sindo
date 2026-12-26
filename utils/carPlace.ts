import type { CarPlace } from "./car";

type PlaceFields = Pick<google.maps.places.Place, "displayName" | "formattedAddress" | "googleMapsURI">;
type TextSearch = (
    request: google.maps.places.SearchByTextRequest,
) => Promise<{ places: PlaceFields[] }>;

// 장소 상세 링크에서만 부가 정보를 제거하고 검색·길찾기 링크는 그대로 둔다.
function shortPlaceUrl(original: string): string {
    let url: URL;
    try {
        url = new URL(original);
    } catch {
        return original;
    }
    const isPlaceLink =
        (url.origin === "https://maps.google.com" && url.pathname === "/") ||
        (url.origin === "https://www.google.com" && /^\/maps\/?$/.test(url.pathname));
    if (!isPlaceLink || url.hash || url.username || url.password) return original;

    // 큰 CID는 숫자로 변환하면 정밀도가 손실될 수 있다.
    const ids = url.searchParams.getAll("cid");
    if (ids.length !== 1 || !/^[1-9]\d{0,19}$/.test(ids[0])) return original;
    for (const key of url.searchParams.keys()) {
        if (!["cid", "g_mp", "hl", "gl", "source"].includes(key)) return original;
    }
    return `https://maps.google.com/?cid=${ids[0]}`;
}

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
            url: shortPlaceUrl(place.googleMapsURI),
        };
    } finally {
        clearTimeout(timer);
    }
}
