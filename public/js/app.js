/**
 * AI Sentiment Analyzer - Frontend Logic
 * 
 * 주요 기능:
 * 1. 입력값 검증 (빈 값, 글자 수 제한)
 * 2. API 요청 시뮬레이션 및 로딩 상태 처리
 * 3. 결과 모달 표시 및 닫기
 * 4. 감성별 색상 동적 적용
 */

document.addEventListener("DOMContentLoaded", () => {
    // --- DOM 요소 선택 ---
    const textarea = document.querySelector("#sentimentText");
    const currentCharCount = document.querySelector("#currentCharCount");
    const analyzeButton = document.querySelector("#analyzeButton");
    const errorMessage = document.querySelector("#errorMessage");

    const modalBackdrop = document.querySelector("#resultModalBackdrop");
    const modalCloseButton = document.querySelector("#modalCloseButton");
    const modalConfirmButton = document.querySelector("#modalConfirmButton");

    const resultLabel = document.querySelector("#resultLabel");
    const resultConfidence = document.querySelector("#resultConfidence");
    const resultReason = document.querySelector("#resultReason");

    // 감성별 색상 매핑 (디자인 시스템 기준)
    const sentimentColors = {
        positive: "#00754A", // 긍정 (스타벅스 그린)
        negative: "#c82014", // 부정 (에러 레드)
        neutral: "rgba(0,0,0,0.58)" // 중립 (서브 텍스트 그레이)
    };

    // --- 기능 1. 입력 글자 수 실시간 표시 ---
    textarea.addEventListener("input", () => {
        const length = textarea.value.length;
        currentCharCount.textContent = length;
        
        // 1000자 초과 시 시각적 피드백 (HTML maxlength로 이미 제한됨)
        if (length >= 1000) {
            currentCharCount.style.color = "var(--color-error)";
        } else {
            currentCharCount.style.color = "var(--color-text-sub)";
        }
        
        // 에러 메시지 초기화
        if (length > 0) {
            errorMessage.textContent = "";
        }
    });

    // --- 기능 2. 감성 분석 실행 (버튼 클릭) ---
    analyzeButton.addEventListener("click", async () => {
        const text = textarea.value.trim();

        // [검증] 빈 값 체크
        if (!text) {
            errorMessage.textContent = "분석할 텍스트를 입력해주세요.";
            textarea.focus();
            return;
        }

        // [상태 변경] 로딩 시작
        setLoading(true);

        try {
            // [API 호출] 실제 백엔드 API 호출
            const result = await analyzeSentiment(text);
            
            // [결과 표시] 모달 열기
            showResult(result);
        } catch (error) {
            console.error("Analysis Error:", error);
            errorMessage.textContent = error.message || "감성 분석 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.";
        } finally {
            // [상태 변경] 로딩 종료
            setLoading(false);
        }
    });

    // --- 실제 API 호출 함수 ---
    async function analyzeSentiment(text) {
        const response = await fetch("/api/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "감성 분석 중 문제가 발생했습니다.");
        }

        return result.data;
    }

    // --- 기능 3. 로딩 상태 처리 함수 ---
    function setLoading(isLoading) {
        if (isLoading) {
            analyzeButton.disabled = true;
            analyzeButton.textContent = "분석 중...";
            errorMessage.textContent = "";
        } else {
            analyzeButton.disabled = false;
            analyzeButton.textContent = "감성분석";
        }
    }

    // --- 기능 4. 결과 모달 표시 함수 ---
    function showResult(data) {
        // 데이터 채우기
        resultLabel.textContent = data.sentimentLabel;
        resultLabel.style.color = sentimentColors[data.sentiment] || sentimentColors.neutral;
        resultConfidence.textContent = `신뢰도 ${data.confidence}%`;
        resultReason.textContent = data.reason;

        // 모달 표시
        modalBackdrop.classList.remove("hidden");
        document.body.style.overflow = "hidden"; // 배경 스크롤 방지
    }

    // --- 기능 5. 모달 닫기 로직 ---
    const closeModal = () => {
        modalBackdrop.classList.add("hidden");
        document.body.style.overflow = ""; // 배경 스크롤 복구
    };

    modalCloseButton.addEventListener("click", closeModal);
    modalConfirmButton.addEventListener("click", closeModal);
    
    // 배경 클릭 시 닫기
    modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) {
            closeModal();
        }
    });

    // ESC 키 입력 시 닫기
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !modalBackdrop.classList.contains("hidden")) {
            closeModal();
        }
    });
});
