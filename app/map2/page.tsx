"use client";

import { ZONE_1_COORDS as zone1 } from "@/constants/zones3";
import { APIProvider, Map } from "@vis.gl/react-google-maps";
import { Polygon } from "../../components/Polygon";
import { ZONE_1_COORDS, ZONE_2_COORDS } from "../../constants/zones2";

export default function MapPage() {
    // 구글 클라우드 콘솔에서 발급받은 API 키를 입력하세요.
    const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

    return (
        <div style={{ width: "100%", height: "1500px", borderRadius: "20px", overflow: "hidden" }}>
            <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
                <Map
                    defaultCenter={{ lat: 12.831, lng: 100.99 }} // 돈므앙 공항 좌표
                    defaultZoom={13}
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
                    <Polygon paths={zone1} fillColor="red" fillOpacity={0.3} strokeWeight={0} />
                </Map>
            </APIProvider>
        </div>
    );
}
