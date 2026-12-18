"use client";

import { APIProvider, Map } from "@vis.gl/react-google-maps";
import { Polygon } from "../../components/Polygon";
import {
    ZONE_1_COORDS,
    ZONE_2_COORDS,
    ZONE_3_COORDS,
    ZONE_4_COORDS,
    ZONE_5_COORDS,
} from "../../constants/zones";

export default function MapPage() {
    // 구글 클라우드 콘솔에서 발급받은 API 키를 입력하세요.
    const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

    return (
        <div style={{ width: "100%", height: "1300px", borderRadius: "20px", overflow: "hidden" }}>
            <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
                <Map
                    defaultCenter={{ lat: 13.897, lng: 100.626 }} // 돈므앙 공항 좌표
                    defaultZoom={11}
                    gestureHandling={"greedy"}
                    disableDefaultUI={true} // 깔끔하게 기본 버튼들 제거
                >
                    <Polygon
                        paths={ZONE_1_COORDS}
                        fillColor="yellow"
                        fillOpacity={0.4}
                        strokeWeight={0}
                    />
                    <Polygon
                        paths={ZONE_2_COORDS}
                        fillColor="blue"
                        fillOpacity={0.2}
                        strokeWeight={0}
                    />
                    <Polygon
                        paths={ZONE_3_COORDS}
                        fillColor="orange"
                        fillOpacity={0.4}
                        strokeWeight={0}
                    />
                    <Polygon
                        paths={ZONE_4_COORDS}
                        fillColor="yellow"
                        fillOpacity={0.4}
                        strokeWeight={0}
                    />
                    <Polygon
                        paths={ZONE_5_COORDS}
                        fillColor="pink"
                        fillOpacity={0.4}
                        strokeWeight={0}
                    />
                </Map>
            </APIProvider>
        </div>
    );
}
