import { findCarPlace } from "../utils/carPlace";
import { test } from "node:test";
import { strict as assert } from "node:assert";
import { getStepCXR } from "../constants/car/cxr";
import { getStepDAD } from "../constants/car/dad";
import { getStepHAN } from "../constants/car/han";
import { getStepPQC } from "../constants/car/pqc";
import { getStepSGN } from "../constants/car/sgn";
import { getStepTPE } from "../constants/car/tpe";
import { formatCarRow, parseCarResult, resolveCarPlace } from "../utils/car";

const booking = {
    fullDate: "2030-01-01", arrivalDate: "1/1", arrivalTime: "09:00",
    bookerName: "가상예약자", bookerEngName: "TEST", flightNum: "TEST01",
    passengerCount: 2, passengerDisplay: "2명", luggageInfo: "없음",
    dropoffLocation: " 가상호텔\n테스트로 1 ",
};
const result = parseCarResult(booking);

for (const [region, steps] of [
    ["나트랑", getStepCXR], ["호치민", getStepSGN], ["다낭", getStepDAD],
    ["하노이", getStepHAN], ["푸꾸옥", getStepPQC], ["대만", getStepTPE],
] as const) {
    test(region + " 차량 안내문에 예약 장소 반영", () => {
        const pickup = steps("픽업", region, result, "SUV", "1");
        assert.ok(pickup.some(s => s.content.includes("도착장소 : 가상호텔 테스트로 1")));
        assert.ok(pickup.every(s => !s.content.includes("undefined")));
        if (region !== "대만") {
            const sending = steps("샌딩", region, result, "SUV");
            assert.ok(sending.some(s => s.content.includes("미팅장소 : 가상호텔 테스트로 1")));
        }
    });
}

test("시트에서 픽업과 샌딩의 출발지 및 도착지 순서 유지", () => {
    const row = (mode: "픽업" | "샌딩") => formatCarRow(result, "다낭", mode, "SUV").split("\t");
    assert.deepEqual(row("픽업").slice(8), ["다낭 국제 공항", "가상호텔 테스트로 1"]);
    assert.deepEqual(row("샌딩").slice(8), ["가상호텔 테스트로 1", "다낭 국제 공항"]);
});

test("장소 누락과 잘못된 분석 결과 처리", () => {
    const missing = parseCarResult({ ...booking, dropoffLocation: "" });
    assert.equal(missing.dropoffLocation, "장소 확인 필요");
    const notice = getStepDAD("샌딩", "다낭", missing, "SUV");
    assert.ok(notice.some(s => s.content.includes("미팅장소 : 장소 확인 필요\n")));
    assert.throws(() => parseCarResult({ ...booking, dropoffLocation: {} }));
    assert.throws(() => parseCarResult({ error: "실패" }));
});

test("장소 검색 결과를 픽업 링크, 샌딩 미팅장소와 시트에 적용", async () => {
    const place = { name: "가상리조트", address: "테스트로 1", url: "https://example.com/test-place" };
    const resolved = await resolveCarPlace(result, async query => {
        assert.equal(query, "가상호텔 테스트로 1");
        return place;
    });
    assert.deepEqual(resolved.place, place);
    assert.equal(resolved.dropoffLocation, result.dropoffLocation);
    for (const steps of [getStepCXR, getStepSGN, getStepDAD, getStepHAN, getStepPQC, getStepTPE]) {
        const pickup = steps("픽업", "테스트", resolved, "SUV", "1");
        assert.ok(pickup.some(s => s.content.includes("도착장소 : 가상리조트\n( https://example.com/test-place )")));
        if (steps !== getStepTPE) {
            const sending = steps("샌딩", "테스트", resolved, "SUV");
            assert.ok(sending.some(s => s.content.includes("미팅장소 : 가상리조트 숙소 앞")));
        }
    }
    assert.equal(formatCarRow(resolved, "다낭", "픽업", "SUV").split("\t")[9], place.name);
    assert.equal(formatCarRow(resolved, "다낭", "샌딩", "SUV").split("\t")[8], place.name);
});

test("검색 실패 시 예약 장소 유지 및 주소 누락 시 검색 생략", async () => {
    assert.equal(await resolveCarPlace(result, async () => null), result);
    assert.equal(await resolveCarPlace(result, async () => { throw new Error("조회 실패"); }), result);
    const empty = parseCarResult({ ...booking, dropoffLocation: "" });
    let called = false;
    await resolveCarPlace(empty, async () => { called = true; return null; });
    assert.equal(called, false);
});

test("Places 텍스트 검색 한 번으로 장소명과 주소, 지도 링크 조회", async () => {
    const place = await findCarPlace(result.dropoffLocation, async request => {
        assert.deepEqual(request, {
            textQuery: result.dropoffLocation,
            fields: ["displayName", "formattedAddress", "googleMapsURI"],
            maxResultCount: 1,
        });
        return { places: [{
            displayName: "가상호텔",
            formattedAddress: "테스트로 1",
            googleMapsURI: "https://example.com/place",
        }] };
    });
    assert.deepEqual(place, {
        name: "가상호텔",
        address: "테스트로 1",
        url: "https://example.com/place",
    });
});

test("Places 결과가 없거나 불완전하면 예약 장소 유지", async () => {
    const query = result.dropoffLocation;
    assert.equal(await findCarPlace(query, async () => ({ places: [] })), null);
    assert.equal(await findCarPlace(query, async () => ({ places: [{ displayName: "가상호텔" }] })), null);
    const place = await findCarPlace(query, async () => ({
        places: [{ displayName: "가상호텔", googleMapsURI: "https://example.com/place" }],
    }));
    assert.equal(place?.address, query);
});

test("대만 샌딩 미팅장소는 호텔명 뒤에 숙소앞을 붙이고 링크만 다음 줄에 표시한다", () => {
    const place = { name: "가상호텔", address: "테스트로 1", url: "https://example.com/hotel" };
    for (const terminal of ["1", "2"] as const) {
        const linked = getStepTPE("샌딩", "대만", { ...result, place }, "밴", terminal);
        assert.ok(linked[1].content.includes(`미팅장소 : 가상호텔 숙소앞\n( ${place.url} )\n도착장소 :`));
        const plain = getStepTPE("샌딩", "대만", result, "밴", terminal);
        assert.ok(plain[1].content.includes("미팅장소 : 가상호텔 테스트로 1 숙소앞\n도착장소 :"));
    }
});

test("대만 픽업과 샌딩은 접수 안내 후 음식물 섭취 안내를 별도로 복사한다", () => {
    for (const terminal of ["1", "2"] as const) {
        for (const steps of [
            getStepTPE("픽업", "대만", result, "SUV", terminal, false),
            getStepTPE("픽업", "대만", result, "SUV", terminal, true),
            getStepTPE("샌딩", "대만", result, "SUV", terminal),
        ]) {
            assert.deepEqual(steps.slice(-3).map(step => step.title),
                ["추천 상품", "접수 안내", "음식물 섭취 추가 안내"]);
            const [receipt, food] = steps.slice(-2);
            assert.equal(receipt.type, "text");
            assert.equal(food.type, "text");
            assert.equal(receipt.content, [
                "* 예약건은 정상적으로 접수 되었습니다.", "",
                "기사님과 차량정보는 이용일 1일전까지 안내 드리겠습니다.",
                "문의사항은 언제든지 연락주세요. 감사합니다 😊",
            ].join("\n"));
            assert.equal(food.content, [
                "📢 대만 차량 이용 안내", "",
                "쾌적한 이동을 위해 차량 탑승 시 아래 내용을 꼭 참고해 주세요!", "",
                "📌 차량 내 음식물 및 음료 섭취 불가 (뚜껑 있는 생수만 가능)",
                "📌 무단 취식으로 오염 시 세차/복구 비용이 청구될 수 있습니다.",
                "(* 건강상 이유나 영유아 동반 등 부득이한 경우 사전에 카카오톡 채널로 말씀해 주세요.)",
            ].join("\n"));
        }
    }
});

test("대만 샌딩은 숙소에서 선택한 타오위안 터미널까지 6단계로 안내한다", () => {
    for (const terminal of ["1", "2"] as const) {
        const steps = getStepTPE("샌딩", "대만", result, "밴", terminal);
        assert.deepEqual(steps.map(step => step.title),
            ["인사말", "확정 정보", "추가 안내", "추천 상품", "접수 안내", "음식물 섭취 추가 안내"]);
        assert.ok(steps.every(step => step.type === "text" && !step.content.includes("undefined")));
        for (const detail of ["가상예약자", "2명", "밴", "1/1, 09:00", "가상호텔 테스트로 1",
            `타오위안 공항 (${terminal}) 터미널`, "TEST01"]) {
            assert.ok(steps[1].content.includes(detail));
        }
        assert.match(steps[2].content, /10분간 무료 대기/);
    }
});

test("대만 픽업 B:L은 차량과 터미널별 게이트를 포함한 11칸이다", () => {
    const data = { ...result, luggageInfo: "24인치 2개" };
    for (const [terminal, gate] of [["1", "19"], ["2", "28"]] as const) {
        const row = formatCarRow(data, "대만", "픽업", "SUV", terminal, false);
        assert.deepEqual(row.split("\t"), [
            "2030-01-01", "가상예약자", "타이베이 픽업", "7인승", "09:00", "TEST01", "-", "2",
            `타오위안 국제공항 ${terminal}터미널 ${gate}번 게이트`, "가상호텔 테스트로 1", "24인치 2개",
        ]);
        const notice = getStepTPE("픽업", "대만", data, "SUV", terminal, false)[1].content;
        assert.ok(notice.includes(`${gate}번 게이트`));
        assert.doesNotMatch(notice, /미팅보드/);
    }
});

test("피켓 구매 시 H열에 한글 예약자명을 넣고 미팅보드 안내를 사용한다", () => {
    const row = formatCarRow(result, "대만", "픽업", "승용차", "2", true).split("\t");
    assert.equal(row[3], "승용차");
    assert.equal(row[6], result.bookerName);
    assert.equal(row[8], "타오위안 국제공항 2터미널");
    const notice = getStepTPE("픽업", "대만", result, "승용차", "2", true)[1].content;
    assert.match(notice, /미팅보드/);
    assert.doesNotMatch(notice, /게이트/);
});

test("대만 샌딩은 항공편명을 유지하고 피켓 선택과 무관하게 숙소에서 공항으로 배차한다", () => {
    const data = { ...result, place: { name: "가상숙소", address: "가상주소", url: "https://example.com/" } };
    const row = formatCarRow(data, "대만", "샌딩", "밴", "1", true);
    assert.deepEqual(row.split("\t"), [
        "2030-01-01", "가상예약자", "타이베이 샌딩", "9인승밴", "09:00", "TEST01", "-", "2",
        "가상숙소", "타오위안 국제공항 1터미널", "없음",
    ]);
    assert.equal(row, formatCarRow(data, "대만", "샌딩", "밴", "1", false));
});

test("대만 복사 시 누락된 항공편·짐과 탭·개행·수식 시작 문자를 안전하게 처리한다", () => {
    const data = { ...result, flightNum: "", luggageInfo: "", dropoffLocation: "=가상\t숙소\r\n별관" };
    const row = formatCarRow(data, "대만", "샌딩", "밴", "2").split("\t");
    assert.equal(row.length, 11);
    assert.equal(row[5], "-");
    assert.equal(row[8], "'=가상 숙소 별관");
    assert.equal(row[10], "-");
});

test("베트남은 기존 10열과 영문명 및 샌딩 항공편 표기를 유지한다", () => {
    assert.deepEqual(formatCarRow(result, "다낭", "샌딩", "SUV", "2", true).split("\t"), [
        "2030-01-01", "가상예약자", "다낭 샌딩", "7S", "09:00", "-", "TEST", "2",
        "가상호텔 테스트로 1", "다낭 국제 공항",
    ]);
});

for (const [terminal, gate, photo] of [
    ["1", "19번 게이트", "/car/tpe-t1-gate19.jpeg"],
    ["2", "28번 게이트", "/car/tpe-t2-gate28.png"],
] as const) {
    test(`대만 ${terminal}터미널 피켓 미구매 시 ${gate} 사진과 공통 사진 사이에 위치 사진을 요청한다`, () => {
        const steps = getStepTPE("픽업", "대만", result, "SUV", terminal, false);
        const place = `타오위안 공항 (${terminal}) 터미널 ${gate} 앞`;
        assert.ok(steps[1].content.includes(`미팅장소 : ${place}\n`));
        assert.ok(steps[1].content.endsWith(`* 타오위안 입국장으로 나오신 후 ${gate}에 도착하시면 메시지 부탁드립니다. 주차장에서 대기 중인 기사님께 전달하여 바로 탑승하실 수 있도록 안내해 드리겠습니다.`));
        assert.deepEqual(steps[2], { title: `${gate} 사진`, type: "image", content: photo, copyImage: true });
        assert.deepEqual(steps[3], {
            title: "위치 사진 요청",
            type: "text",
            content: [
                `* ${gate} 도착하시어, 계신 위치 사진 한장을 이 채팅방에 보내주세요.`,
                `* 기사님은 주차장에서 미리 대기하며, 연락을 주시면 ${gate} 미팅장소로 이동하여 서비스 도움 드립니다.`,
            ].join("\n\n"),
        });
        assert.deepEqual(steps[4], { title: "사진 1", type: "image", content: "/car/tpe_p_1.png", copyImage: true });
        assert.equal(steps[5].title, "추천 상품");
    });

    test(`대만 ${terminal}터미널 피켓 구매 시 시트 출발장소와 미팅보드 안내에 게이트가 없다`, () => {
        const row = formatCarRow(result, "대만", "픽업", "SUV", terminal, true).split("\t");
        assert.equal(row[8], `타오위안 국제공항 ${terminal}터미널`);
        const pickup = getStepTPE("픽업", "대만", result, "SUV", terminal, true);
        assert.match(pickup[1].content, /미팅보드/);
        const sending = getStepTPE("샌딩", "대만", result, "SUV", terminal);
        assert.deepEqual(pickup.filter(step => step.type === "image"), [
            { title: "사진 1", type: "image", content: "/car/tpe_p_1.png", copyImage: true },
        ]);
        assert.ok(sending.every(step => step.type !== "image"));
        assert.ok([...pickup, ...sending].every(step => !step.content.includes("게이트")));
        assert.ok([...pickup, ...sending].every(step => !step.content.includes("위치 사진")));
    });
}

const cid = "12345678901234567890";
const shortUrl = `https://maps.google.com/?cid=${cid}`;
const longUrl = `${shortUrl}&g_mp=${"a".repeat(63)}&hl=ko&gl=KR&source=local`;

function mockPlace(googleMapsURI: string) {
    return findCarPlace("가상호텔", async () => ({
        places: [{ displayName: "가상호텔", formattedAddress: "테스트로 1", googleMapsURI }],
    }));
}

test("Places 링크를 143자에서 49자로 줄이고 20자리 CID를 그대로 유지한다", async () => {
    assert.equal(longUrl.length, 143);
    assert.equal(shortUrl.length, 49);
    for (const url of [longUrl, `https://www.google.com/maps?hl=ko&cid=${cid}&gl=KR`, shortUrl]) {
        assert.deepEqual(await mockPlace(url), { name: "가상호텔", address: "테스트로 1", url: shortUrl });
    }
});

test("장소 식별이 불명확하거나 다른 목적의 링크는 원문을 보존한다", async () => {
    for (const url of [
        "https://maps.app.goo.gl/example",
        "https://maps.google.com/?q=hotel",
        "https://maps.google.com/?cid=",
        "https://maps.google.com/?cid=12abc",
        "https://maps.google.com/?cid=0",
        "https://maps.google.com/?cid=123456789012345678901",
        `http://maps.google.com/?cid=${cid}&hl=ko`,
        `https://user@maps.google.com/?cid=${cid}&hl=ko`,
        `${shortUrl}&q=hotel`,
        `${shortUrl}&cid=123`,
        `${shortUrl}&destination=airport`,
        `${shortUrl}#details`,
        `https://www.google.com/maps/dir/?cid=${cid}`,
        `https://maps.google.com.example.org/?cid=${cid}&hl=ko`,
        "invalid-url",
    ]) {
        assert.equal((await mockPlace(url))?.url, url);
    }
});

test("픽업과 대만 샌딩 안내에 복사용 단축 링크를 적용하고 시트 양식은 유지한다", async () => {
    const resolved = await resolveCarPlace(result, () => mockPlace(longUrl));
    assert.ok(resolved.place);
    assert.equal(resolved.place.url, shortUrl);
    for (const steps of [getStepCXR, getStepSGN, getStepDAD, getStepHAN, getStepPQC, getStepTPE]) {
        const pickup = steps("픽업", "테스트", resolved, "SUV", "1");
        assert.ok(pickup.some(s => s.content.includes(`( ${shortUrl} )`)));
    }
    const sending = getStepTPE("샌딩", "대만", resolved, "밴", "2");
    assert.ok(sending.some(s => s.content.includes(`( ${shortUrl} )`)));
    const before = { ...resolved, place: { ...resolved.place, url: longUrl } };
    for (const mode of ["픽업", "샌딩"] as const) {
        for (const terminal of ["1", "2"] as const) {
            for (const picket of [false, true]) {
                assert.equal(
                    formatCarRow(resolved, "대만", mode, "밴", terminal, picket),
                    formatCarRow(before, "대만", mode, "밴", terminal, picket),
                );
            }
        }
        assert.equal(formatCarRow(resolved, "다낭", mode, "SUV"), formatCarRow(before, "다낭", mode, "SUV"));
    }
    for (const steps of [getStepCXR, getStepSGN, getStepDAD, getStepHAN, getStepPQC]) {
        assert.deepEqual(steps("샌딩", "테스트", resolved, "SUV"), steps("샌딩", "테스트", before, "SUV"));
    }
});
