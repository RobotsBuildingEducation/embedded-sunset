import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Badge,
  Box,
  Button,
  HStack,
  Input,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
  VStack,
} from "@chakra-ui/react";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "@chakra-ui/icons";
import TracePlayer from "./TracePlayer.jsx";
import { CodeEditor } from "../CodeEditor/CodeEditor";
import { getQuestionType, scrambleArray } from "../../utility/questionTypes";
import { PlayExample } from "./PlayExample.jsx";
import QuestionText from "../QuestionText/QuestionText.jsx";
import { AnswerText, CodeBlock, CodeWindow, blankKeys, languageOf } from "../Code/Code.jsx";
import { blankVoiceInstructions, blanksFromVoiceReply } from "./blankVoice.js";

const copy = {
  en: {
    blank: "Blank",
    choose: "Choose an answer",
    tests: "Success checks",
    pair: "Matching definition",
    line: "Line",
  },
  es: {
    blank: "Espacio",
    choose: "Elige una respuesta",
    tests: "Criterios de éxito",
    pair: "Definición correspondiente",
    line: "Línea",
  },
};

const localeFor = (userLanguage) => (userLanguage === "es" ? "es" : "en");

export const CodePanel = ({ code, selectedLines = [], onLineClick, activeLine, lineLabel }) => (
  <CodeWindow
    code={code}
    title={languageOf(code) === "css" ? "style.css" : /<[A-Za-z][^>]*>/.test(code) ? "App.jsx" : "code.js"}
    selected={selectedLines}
    active={activeLine}
    onLine={onLineClick}
    lineLabel={lineLabel}
  />
);

export { PlayExample } from "./PlayExample.jsx";

const OptionCards = ({ options, value, onChange, code = false }) => (
  <VStack width="100%" align="stretch" spacing={3}>
    {(options || []).map((option, index) => {
      const isSelected = value === option;

      return (
        <Button
          key={`${index}-${option}`}
          variant="unstyled"
          height="auto"
          minH="54px"
          p={{ base: 3.5, md: 4 }}
          display="block"
          width="100%"
          textAlign="left"
          borderWidth="2px"
          borderColor={isSelected ? "pink.400" : "appBorder"}
          bg={isSelected ? "appSurfaceElevated" : "appSurface"}
          borderRadius="xl"
          boxShadow={isSelected ? "md" : "sm"}
          _hover={{
            borderColor: isSelected ? "pink.400" : "pink.300",
            bg: isSelected ? "appSurfaceElevated" : "appSurfaceHover",
          }}
          transition="all 0.15s ease"
          aria-pressed={isSelected}
          onClick={() => onChange(option)}
        >
          <Box fontSize={{ base: "15px", md: "16px" }} fontWeight="normal" whiteSpace="normal" lineHeight="1.5">
            <AnswerText text={option} code={code} />
          </Box>
        </Button>
      );
    })}
  </VStack>
);

const FillCodeBlanks = ({
  question,
  value,
  onChange,
  labels,
  renderTypedInput,
}) => {
  const template = String(question.template || "");
  const keys = useMemo(() => blankKeys(template), [template]);
  const voice = useMemo(
    () => ({
      instructions: blankVoiceInstructions(question),
      parse: (reply, current) => blanksFromVoiceReply(reply, question, current),
    }),
    [question],
  );

  const getHeaderTitle = () => {
    if (question.filename) return question.filename;
    if (languageOf(template) === "css") return "style.css";
    if (
      template.includes("<input") ||
      template.includes("<div") ||
      template.includes("<button") ||
      template.includes("<html") ||
      template.includes("</")
    ) {
      return template.includes("React") ||
        template.includes("useState") ||
        template.includes("className")
        ? "App.jsx"
        : "index.html";
    }
    if (template.trim().startsWith("{") && template.includes('"scripts"')) {
      return "package.json";
    }
    return "script.js";
  };

  const renderBlank = (position) => {
    const key = keys[position];
    const current = value?.[key] || "";
    return (
      <input
        className="code-blank"
        aria-label={`${labels.blank} ${position + 1}`}
        placeholder="···"
        value={current}
        style={{ width: `${Math.max(4, current.length + 1)}ch` }}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange({ ...(value || {}), [key]: event.target.value })}
      />
    );
  };

  const panel = (
    <Box width="100%">
      <CodeWindow code={template} title={getHeaderTitle()} blanks renderBlank={renderBlank} />
    </Box>
  );

  return renderTypedInput
    ? renderTypedInput({
        kind: "blanks",
        value,
        onChange,
        input: panel,
        voice,
      })
    : panel;
};

const ReorderLines = ({ question, value, onChange }) => {
  const lines =
    Array.isArray(value) && value.length > 0 ? value : question.lines || [];
  const move = (index, offset) => {
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= lines.length) return;
    const next = [...lines];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    onChange(next);
  };
  return (
    <VStack width="100%" align="stretch" spacing={2}>
      {lines.map((line, index) => (
        <HStack
          key={`${index}-${line}`}
          bg="appSurface"
          borderWidth="1.5px"
          borderColor="appBorder"
          borderRadius="xl"
          minHeight="48px"
          p={{ base: 2, md: 2.5 }}
          spacing={{ base: 2, md: 2.5 }}
          boxShadow="sm"
          _hover={{ borderColor: "pink.300", boxShadow: "md" }}
          transition="all 0.15s ease"
        >
          <Badge
            colorScheme="pink"
            borderRadius="md"
            minW="22px"
            textAlign="center"
            px={1.5}
            py={0.5}
            fontSize="xs"
            fontWeight="bold"
            flexShrink={0}
          >
            {index + 1}
          </Badge>
          <Box flex="1" minW={0} py={1}>
            <CodeBlock code={line} />
          </Box>
          <VStack spacing={0.5} justify="center" flexShrink={0}>
            <Button
              type="button"
              size="xs"
              width="26px"
              height="22px"
              p={0}
              borderRadius="md"
              aria-label="Move line up"
              onClick={() => move(index, -1)}
              isDisabled={index === 0}
              colorScheme="pink"
              variant="ghost"
              _hover={{ bg: "pink.50", color: "pink.600" }}
            >
              <ChevronUpIcon boxSize={3.5} />
            </Button>
            <Button
              type="button"
              size="xs"
              width="26px"
              height="22px"
              p={0}
              borderRadius="md"
              aria-label="Move line down"
              onClick={() => move(index, 1)}
              isDisabled={index === lines.length - 1}
              colorScheme="pink"
              variant="ghost"
              _hover={{ bg: "pink.50", color: "pink.600" }}
            >
              <ChevronDownIcon boxSize={3.5} />
            </Button>
          </VStack>
        </HStack>
      ))}
    </VStack>
  );
};

const MatchPairs = ({ question, value, onChange, labels }) => {
  const pairs = question.pairs || [];
  const choices = useMemo(
    () => question.choices || pairs.map((pair) => pair.right),
    [pairs, question.choices],
  );
  return (
    <VStack width="100%" align="stretch" spacing={3}>
      {pairs.map((pair) => {
        const selected = value?.[pair.left] || "";
        return (
          <Menu key={pair.left} matchWidth>
            <MenuButton
              as={Button}
              variant="unstyled"
              display="block"
              width="100%"
              height="auto"
              bg="appSurface"
              borderRadius="2xl"
              borderWidth="1.5px"
              borderColor={selected ? "pink.300" : "appBorder"}
              p={4}
              boxShadow="sm"
              textAlign="left"
              cursor="pointer"
              transition="all 0.2s ease"
              _hover={{
                borderColor: "pink.400",
                boxShadow: "md",
                bg: "appSurfaceHover",
              }}
              _active={{ bg: "appSurfaceElevated", transform: "scale(0.995)" }}
            >
              <HStack justify="space-between" align="flex-start" mb={2}>
                <Box flex="1" minW={0} fontSize="16px" fontWeight="bold" whiteSpace="normal" lineHeight="1.4">
                  <AnswerText text={pair.left} />
                </Box>
                <ChevronDownIcon boxSize={5} color="pink.400" />
              </HStack>
              <Box
                fontSize="15px"
                color={selected ? "inherit" : "appTextMuted"}
                fontWeight="normal"
                whiteSpace="normal"
                lineHeight="1.5"
              >
                {selected ? <AnswerText text={selected} /> : labels.pair}
              </Box>
            </MenuButton>
            <MenuList
              zIndex="popover"
              bg="appSurfaceElevated"
              borderColor="appBorder"
              maxH="300px"
              overflowY="auto"
              borderRadius="xl"
              boxShadow="xl"
              p={1.5}
            >
              {choices.map((choice) => (
                <MenuItem
                  key={choice}
                  onClick={() =>
                    onChange({ ...(value || {}), [pair.left]: choice })
                  }
                  bg={selected === choice ? "pink.50" : "transparent"}
                  color={selected === choice ? "pink.600" : "inherit"}
                  fontWeight={selected === choice ? "bold" : "normal"}
                  _hover={{ bg: "pink.100", color: "pink.700" }}
                  borderRadius="lg"
                  whiteSpace="normal"
                  textAlign="left"
                  fontSize="15px"
                  lineHeight="1.5"
                  py={2.5}
                  px={3}
                  my={0.5}
                >
                  <Box flex="1" minW={0}>
                    <AnswerText text={choice} />
                  </Box>
                </MenuItem>
              ))}
            </MenuList>
          </Menu>
        );
      })}
    </VStack>
  );
};

const Workbench = ({
  question,
  value,
  onChange,
  userLanguage,
  labels,
  renderTypedInput,
}) => {
  const starterCode =
    typeof question.starterCode === "string" ? question.starterCode : "";
  const isStale =
    typeof value === "string" &&
    starterCode &&
    starterCode.includes("appName") &&
    value.includes("console.log(1)");
  const editorValue =
    typeof value === "string" && !isStale ? value : starterCode;

  return (
    <VStack width="100%" align="stretch" spacing={4}>
      {renderTypedInput ? (
        renderTypedInput({
          kind: "code",
          value: editorValue,
          onChange,
          height: 280,
        })
      ) : (
        <CodeEditor
          value={editorValue}
          onChange={onChange}
          height={280}
          userLanguage={userLanguage}
        />
      )}
      {question.tests?.length > 0 && (
        <Box
          bg="appSurface"
          borderWidth="1px"
          borderColor="appBorder"
          borderRadius="xl"
          p={4}
        >
          <Text fontWeight="bold" mb={2}>
            {labels.tests}
          </Text>
          {question.tests.map((test) => (
            <HStack key={test} align="baseline" spacing={2} fontSize="15px" lineHeight="1.6" textAlign="left">
              <Box as="span" aria-hidden="true">
                ✓
              </Box>
              <Box flex="1" minW={0}>
                <QuestionText text={test} />
              </Box>
            </HStack>
          ))}
        </Box>
      )}
    </VStack>
  );
};

// `renderTypedInput({ kind, value, onChange, height?, placeholder?, input?,
// voice? })` lets the host wrap any typed answer in its own input, e.g. the
// voice-request controls classic exercises use. Kind "code" and "line" ask the
// host for an editor or a one-line field; kind "blanks" passes the finished
// blanks panel as `input` plus a `voice` adapter ({ instructions, parse }) for
// filling it from a spoken request. Without it, plain inputs.
export default function QuestionMode({
  step,
  value,
  onChange,
  userLanguage,
  renderTypedInput,
}) {
  const type = getQuestionType(step);
  const question = step.question || {};
  const locale = localeFor(userLanguage);
  const labels = copy[locale];
  const [initializedType, setInitializedType] = useState("");

  useEffect(() => {
    const initializationKey = `${step.title}-${type}`;
    const hasAnswer = value !== null && value !== undefined;
    if (initializedType === initializationKey && hasAnswer) return;
    if (type === "parsons")
      onChange(scrambleArray(question.lines || []));
    else if (["fixBug", "refactoring"].includes(type))
      onChange(question.starterCode || "");
    else if (["fillCodeBlanks", "matchPairs"].includes(type)) onChange({});
    else if (type === "relevantLine") onChange([]);
    else onChange("");
    setInitializedType(initializationKey);
  }, [
    initializedType,
    onChange,
    question.lines,
    question.starterCode,
    step.title,
    type,
    value,
  ]);

  const toggleLine = (lineNumber) => {
    const selected = Array.isArray(value) ? value : [];
    if (question.allowMultiple) {
      onChange(
        selected.includes(lineNumber)
          ? selected.filter((line) => line !== lineNumber)
          : [...selected, lineNumber],
      );
    } else {
      onChange([lineNumber]);
    }
  };

  const previewSource = useMemo(() => {
    if (question.previewCode) return question.previewCode;
    if (typeof value === "string" && value.trim()) return value;
    if (Array.isArray(value) && value.length > 0 && type === "parsons") {
      return value.join("\n");
    }
    if (question.starterCode && typeof question.starterCode === "string") {
      return question.starterCode;
    }
    return "";
  }, [question.previewCode, question.starterCode, type, value]);

  const shouldRenderPreview = Boolean(
    (step.showPreview || question.showPreview) &&
      previewSource &&
      previewSource.trim(),
  );

  return (
    <VStack spacing={5} width="100%" maxWidth="600px" align="stretch">
      {shouldRenderPreview && (
        <PlayExample es={locale === "es"} code={previewSource} />
      )}
      {type === "codeTracing" && (
        <>
          <TracePlayer traceKey={step.traceKey} language={locale} prediction={value}>
            {(activeLine) => <CodePanel code={question.code} activeLine={activeLine} />}
          </TracePlayer>
          {question.options?.length ? (
            <OptionCards
              options={question.options}
              value={value}
              onChange={onChange}
              code
            />
          ) : renderTypedInput ? (
            renderTypedInput({
              kind: "line",
              value: typeof value === "string" ? value : "",
              onChange,
              placeholder: question.placeholder || labels.choose,
            })
          ) : (
            <Input
              value={value || ""}
              onChange={(event) => onChange(event.target.value)}
              placeholder={question.placeholder || labels.choose}
            />
          )}
        </>
      )}
      {type === "fillCodeBlanks" && (
        <FillCodeBlanks
          question={question}
          value={value}
          onChange={onChange}
          labels={labels}
          renderTypedInput={renderTypedInput}
        />
      )}
      {type === "parsons" && (
        <ReorderLines question={question} value={value} onChange={onChange} />
      )}
      {type === "matchPairs" && (
        <MatchPairs
          question={question}
          value={value}
          onChange={onChange}
          labels={labels}
        />
      )}
      {type === "relevantLine" && (
        <CodePanel
          code={question.code}
          selectedLines={Array.isArray(value) ? value : []}
          onLineClick={toggleLine}
          lineLabel={labels.line}
        />
      )}
      {type === "bestImplementation" && (
        <OptionCards
          options={question.options}
          value={value}
          onChange={onChange}
          code
        />
      )}
      {["fixBug", "refactoring"].includes(type) && (
        <Workbench
          question={question}
          value={value}
          onChange={onChange}
          userLanguage={userLanguage}
          labels={labels}
          renderTypedInput={renderTypedInput}
        />
      )}
    </VStack>
  );
}
