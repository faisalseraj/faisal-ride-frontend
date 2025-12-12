import { useCallback, useEffect, useMemo } from "react";

import { SimpleSelect } from "@/components/Inputs/SelectInput";
import { useSearchParamsUpdate } from "@/app/_hooks/useQueryParams";

const chatGptOptions = [
  { value: "gpt-4o-mini", label: "GPT 4o Mini" },
  { value: "chatgpt-4o-latest", label: "Chatgpt 4o Latest" },
];
const geminiOptions = [
  { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
  { value: "gemini-2.0-flash-lite", label: "Gemini 2.0 Flash Lite" },
  { value: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
  { value: "gemini-1.5-flash", label: "Gemini 1.5 Flash" },
  { value: "gemini-1.0-pro", label: "Gemini 1.0 Pro" },
  { value: "gemini-1.0-pro-vision", label: "Gemini 1.0 Pro Vision" },
  { value: "gemini-2.0-flash-001", label: "Gemini 2.0 Flash 001" },
  { value: "gemini-2.0-flash-lite-001", label: "Gemini 2.0 Flash Lite 001" },
  { value: "gemini-1.5-pro-002", label: "Gemini 1.5 Pro 002" },
  { value: "gemini-1.5-flash-002", label: "Gemini 1.5 Flash 002" },
  { value: "gemini-1.0-pro-vision-001", label: "Gemini 1.0 Pro Vision 001" },
];

const claudeOptions = [
  { value: "claude-3-5-sonnet-latest", label: "Claude 3.5 Latest" },
  { value: "claude-3-7-sonnet-20250219", label: "Claude 3.7 Sonnet" },
  { value: "claude-3-5-haiku-20241022", label: "Claude 3.5 Haiku" },
  { value: "claude-3-5-sonnet-20241022", label: "Claude 3.5 Sonnet v2" },
  { value: "claude-3-5-sonnet-20240620", label: "Claude 3.5 Sonnet" },
  { value: "claude-3-opus-20240229", label: "Claude 3 Opus" },
  { value: "claude-3-sonnet-20240229", label: "Claude 3 Sonnet" },
  { value: "claude-3-haiku-20240307", label: "Claude 3 Haiku" },
];
export const Models = ({ onChange, label }: any) => {
  const { getParam } = useSearchParamsUpdate();

  const getOptions = useCallback(() => {
    const model = getParam("aiModel");
    if (model === "Gemini") return geminiOptions;
    if (model === "Claude") return claudeOptions;
    return chatGptOptions;
  }, [getParam]);

  const options = useMemo(() => {
    const op = getOptions();

    return op;
  }, [getOptions, onChange, getParam]);
  const aiModel = useMemo(() => {
    return getParam("aiModel");
  }, [getParam]);
  useEffect(() => {
    if (aiModel !== options?.[0]?.value) {
      onChange(options[0]);
    }
  }, [options, aiModel]);
  return (
    <SimpleSelect
      key={getParam("aiModel")}
      label={label}
      options={options}
      onChange={onChange}
    />
  );
};
