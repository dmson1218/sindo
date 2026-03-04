import { GoogleMapsContext, useMapsLibrary } from "@vis.gl/react-google-maps";
import { forwardRef, useContext, useEffect, useImperativeHandle, useRef } from "react";

export type PolygonProps = google.maps.PolygonOptions & {
    paths?:
        | google.maps.MVCArray<google.maps.MVCArray<google.maps.LatLng>>
        | google.maps.MVCArray<google.maps.LatLng>
        | google.maps.LatLng[]
        | google.maps.LatLngLiteral[];
    onClick?: (e: google.maps.PolyMouseEvent) => void;
};

export type PolygonRef = {
    polygon: google.maps.Polygon | null;
};

export const Polygon = forwardRef<PolygonRef, PolygonProps>((props, ref) => {
    const { onClick, paths, ...options } = props;
    const polygonRef = useRef<google.maps.Polygon | null>(null);
    const maps = useMapsLibrary("maps");
    const context = useContext(GoogleMapsContext);

    useImperativeHandle(ref, () => ({
        polygon: polygonRef.current,
    }));

    useEffect(() => {
        if (!maps || !context?.map) return;

        polygonRef.current = new google.maps.Polygon(options);
        polygonRef.current.setMap(context.map);

        return () => {
            polygonRef.current?.setMap(null);
        };
    }, [maps, context, options]);

    useEffect(() => {
        if (!polygonRef.current) return;
        polygonRef.current.setOptions(options);
    }, [options]);

    useEffect(() => {
        if (!polygonRef.current || !paths) return;
        polygonRef.current.setPaths(paths);
    }, [paths]);

    useEffect(() => {
        if (!polygonRef.current || !onClick) return;
        const listener = polygonRef.current.addListener("click", onClick);
        return () => listener.remove();
    }, [onClick]);

    return null;
});

Polygon.displayName = "Polygon";
