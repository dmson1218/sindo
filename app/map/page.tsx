"use client";

import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";
import { Polygon } from "../../components/Polygon";
import { ZONE_1_COORDS } from "../../constants/zones";

export default function MapPage() {
    // 구글 클라우드 콘솔에서 발급받은 API 키를 입력하세요.
    const GOOGLE_MAPS_API_KEY = "AIzaSyAlVrGY1wPyEp8OBj9CkYhXVexlezY5LEg";

    return (
        <div style={{ width: "100%", height: "1000px", borderRadius: "20px", overflow: "hidden" }}>
            <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
                <Map
                    defaultCenter={{ lat: 11.998, lng: 109.219 }} // 나트랑 깜란 공항 좌표
                    defaultZoom={13}
                    gestureHandling={"greedy"}
                    disableDefaultUI={true} // 깔끔하게 기본 버튼들 제거
                >
                    {/* 공항 위치에 마커 하나 찍어두기 */}
                    <Marker position={{ lat: 11.998, lng: 109.219 }} />
                    {/* 1군 구역 표시 */}
                    <Polygon
                        paths={ZONE_1_COORDS}
                        fillColor="#0000FF"
                        fillOpacity={0.2}
                        strokeColor="#0000FF"
                    />
                </Map>
            </APIProvider>
        </div>
    );
}
