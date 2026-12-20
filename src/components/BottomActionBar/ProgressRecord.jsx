import React, { useEffect, useState } from "react";
import { Box, Flex, SimpleGrid, Text } from "@chakra-ui/react";
import WaveBar from "../WaveBar";
import {
  BASE_QUESTION_COUNT,
  subscribeToQuestionsAnswered,
} from "../../utility/nosql";

// The same five bars the cloud transition shows after a question, kept small
// enough to sit under the answer report. Hosts that skip the transition (the
// school) pass the numbers so the learner still sees the record grow.
const QUESTION_GOAL = 7500;

const Meter = ({ label, value, percent, start, end, delay, wide }) => (
  <Box gridColumn={wide ? "1 / -1" : undefined} minW={0} data-bar="record">
    <Flex justify="space-between" align="baseline" gap={2} mb="4px">
      <Text fontSize="xs" fontWeight="600" color="appTextMuted" noOfLines={1}>
        {label}
      </Text>
      <Text fontSize="xs" fontWeight="600" color="appText" whiteSpace="nowrap">
        {value}
      </Text>
    </Flex>
    <Box data-record-track>
      <WaveBar
        value={percent}
        height={10}
        start={start}
        end={end}
        delay={delay}
        bg="appSurfaceGlass"
        border="var(--chakra-colors-appBorder)"
      />
    </Box>
  </Box>
);

export default function ProgressRecord({ record, userLanguage = "en", translation = {} }) {
  const es = String(userLanguage).startsWith("es");
  const words = translation[userLanguage] || translation.en || {};
  const [answered, setAnswered] = useState(BASE_QUESTION_COUNT);

  useEffect(() => {
    const unsubscribe = subscribeToQuestionsAnswered(setAnswered, () => {});
    return () => unsubscribe?.();
  }, []);

  if (!record) return null;
  const balance = record.balanceProgress === 0 ? 0 : record.balanceProgress - 1;
  const community = String(words.communityGoal || (es ? "Meta comunitaria" : "Community goal"))
    .replace(/[:\s]+$/, "");
  const count = (n) => Number(n || 0).toLocaleString(es ? "es" : "en");

  return (
    <SimpleGrid
      columns={2}
      spacingX={3}
      spacingY={2.5}
      width="100%"
      px={{ base: 1, sm: 2 }}
      pt={1}
      pb={1}
      data-bar="records"
      aria-label={es ? "Tu progreso" : "Your progress"}
      role="group"
    >
      <Meter
        label={es ? "Salario" : "Salary"}
        value={`$${count(record.salary)}${es ? "/año" : "/yr"}`}
        percent={record.salaryProgress}
        start="#43e97b"
        end="#38f9d7"
        delay={0.2}
      />
      <Meter
        label={es ? "Saldo" : "Balance"}
        value={`${balance} ₿`}
        percent={balance}
        start="#fce09d"
        end="#fef37b"
        delay={0}
      />
      <Meter
        label={es ? "Progreso" : "Progress"}
        value={`${Math.round(record.stepProgress || 0)}%`}
        percent={record.stepProgress}
        start="#0345fc"
        end="#03f4fc"
        delay={0.1}
      />
      <Meter
        label={record.dailyGoalLabel || words.dailyGoal || (es ? "Meta diaria" : "Daily goal")}
        value={`${record.dailyProgress ?? 0}/${record.dailyGoals ?? 0}`}
        percent={record.dailyGoalProgress}
        start="#03f4fc"
        end="#fef37b"
        delay={0}
      />
      <Meter
        wide
        label={community}
        value={`${count(answered)}/${count(QUESTION_GOAL)} ${words.questions || (es ? "preguntas" : "questions")}`}
        percent={Math.min((answered / QUESTION_GOAL) * 100, 100)}
        start="#bf66ff"
        end="#7300ff"
        delay={0}
      />
    </SimpleGrid>
  );
}
