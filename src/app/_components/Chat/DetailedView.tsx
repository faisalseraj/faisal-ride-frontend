"use client";

import { Box, HStack, Heading, Stack, Tag, Text, Wrap } from "@chakra-ui/react";
import React, { useState } from "react";

import CodeBlock from "./TextFormatter";
import { Collapsible } from "@chakra-ui/react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { dracula } from "react-syntax-highlighter/dist/esm/styles/prism";
import { format } from "date-fns";

interface DetailItemProps {
  label: string;
  value: any;
}

const InternalTag = ({
  label,
  closable,
}: {
  label: string;
  closable?: boolean;
}) => (
  <Tag.Root padding={2}>
    <Tag.Label fontSize={14}>{label}</Tag.Label>
  </Tag.Root>
);

const DetailItem: React.FC<DetailItemProps> = ({ label, value }) => (
  <Box my={2}>
    <Text
      fontWeight="bold"
      fontSize="md"
      color="gray.500"
      textTransform={"capitalize"}
    >
      {label?.replace("response.", "")}
    </Text>
    <Text fontSize="md">{value}</Text>
  </Box>
);

interface ResponseDetailProps {
  title: string;
  data: Record<string, any>;
}

const Step = ({ children }: any) => {
  return <Box>{children}</Box>;
};

const StepTitle = ({ children }: any) => {
  return <Text className="stepTitle">{children}</Text>;
};

const StepDescription = ({ children }: any) => {
  return <Text fontSize="lg">{children}</Text>;
};

const StepSeparator = () => {
  return <Box border={"1px solid red"} />;
};

const StepItem = ({ children }: any) => {
  <Text fontSize="lg" fontWeight="bold">
    {children}
  </Text>;
};

const ResponseDetail: React.FC<ResponseDetailProps> = ({ title, data }) => {
  const renderValue = (value: any) => {
    if (typeof value === "boolean") {
      return value ? "True" : "False";
    }
    if (Array.isArray(value)) {
      return (
        <Wrap spaceX={2}>
          {value.map((item, index) => (
            <InternalTag
              key={index}
              label={
                typeof item === "object" ? JSON.stringify(item, null, 2) : item
              }
            />
          ))}
        </Wrap>
      );
    }
    if (typeof value === "object" && value !== null) {
      return (
        <Collapsible.Root>
          <Collapsible.Trigger paddingY="3">Toggle Details</Collapsible.Trigger>
          <Collapsible.Content>
            <Box padding="4" borderLeft="1px solid lightgray">
              <SyntaxHighlighter language="json" style={dracula} wrapLongLines>
                {JSON.stringify(value, null, 2)}
              </SyntaxHighlighter>
            </Box>
          </Collapsible.Content>
        </Collapsible.Root>
      );
    }

    return <CodeBlock code={value} />;
  };

  const fieldsTodisplay = [
    // "prompt",
    "response",
    "summary",
    "keywords",
    // "roles",
  ];
  const renderObjectDetails = (obj: Record<string, any>, prefix = "") => {
    return Object.entries(obj)
      ?.filter((key) => fieldsTodisplay.includes(key?.[0]))
      .map(([key, value]) => (
        <DetailItem
          key={`${prefix}${key}`}
          label={
            typeof value === "object" && value !== null && !Array.isArray(value)
              ? ""
              : `${prefix}${key}`
          }
          value={
            typeof value === "object" && value !== null && !Array.isArray(value)
              ? renderObjectDetails(value, `${key}.`)
              : renderValue(value)
          }
        />
      ));
  };

  return (
    <Box borderLeft="1px solid lightgray" borderRadius="lg" p={4} mb={4}>
      <Heading fontSize="md" fontWeight={600} textAlign={"center"} mb={2}>
        {title}
      </Heading>
      {renderObjectDetails(data)}
    </Box>
  );
};

interface MemoryDataItem {
  createdAt: string;
  _id: string;
  keywords: string[];
  summary: string;
  roles: string[];
  response: string;
}

interface DataItem {
  _id?: string;
  userId?: string;
  isDeleted?: boolean;
  chatHistoryId?: string;
  initialChatGPTResponse?: Record<string, any>;
  initialClaudeResponse?: Record<string, any>;
  initialGeminiResponse?: Record<string, any>;
  memoryData?: MemoryDataItem[];
  initialSynthesisUsingChatGpt?: Record<string, any>;
  reround1ChatGPTResponse?: Record<string, any>;
  reround1ClaudeResponse?: Record<string, any>;
  reround1GeminiResponse?: Record<string, any>;
  refinedResponseFromChatGpt?: Record<string, any>;
  tokens: number;
  createdAt?: string;
  updatedAt?: string;
  __v: number;
}

interface DetailedViewProps {
  data: DataItem[];
  isLoading: boolean;
}

const DetailedView: React.FC<DetailedViewProps> = ({ data, isLoading }) => {
  if (!data || data.length === 0) {
    return <Text>No data available.</Text>;
  }
  const item = data[0]; // Assuming you want to display details for the first item

  const steps = [
    { title: "1", description: "Initial Response Generation" },
    { title: "2", description: "Memory Layer" },
    { title: "3", description: "Initial Synthesis" },
    { title: "4", description: "Reround" },
    { title: "5", description: "Final Result" },
  ];

  const [activeStep, setActiveStep] = useState<number | null>(null);

  const toggleStep = (index: number) => {
    setActiveStep((prev) => (prev === index ? null : index));
  };

  return (
    <Stack>
      <Heading fontSize={16} fontWeight={600} alignSelf={"center"} mb={4}>
        Detailed View
      </Heading>
      {steps.map((step, index) => (
        <Box bg='red' key={index}>
          <HStack
          bg='green'
            className="title-container"
            onClick={() => toggleStep(index)}
            cursor="pointer"
            maxW={"100%"}
            justifyContent={"space-between"}
          >
            <HStack>
              <StepTitle>{step.title}</StepTitle>
              <StepDescription>{step.description}</StepDescription>
            </HStack>
            <Box as="span">
              {/* <FaArrowAltCircleDown/> */}
              {activeStep === index ? "▲" : "▼"}
            </Box>
          </HStack>
          {activeStep === index && (
            <Box
              borderLeft="1px solid lightgray"
              borderRadius="lg"
              p={4}
              mt={2}
            >
              {index === 0 && (
                <Stack>
                  {item?.initialChatGPTResponse && (
                    <ResponseDetail
                      title="Initial ChatGPT Response"
                      data={item.initialChatGPTResponse}
                    />
                  )}
                  {item.initialGeminiResponse && (
                    <ResponseDetail
                      title="Initial Gemini Response"
                      data={item.initialGeminiResponse}
                    />
                  )}
                  {item.initialClaudeResponse && (
                    <ResponseDetail
                      title="Initial Claude Response"
                      data={item.initialClaudeResponse}
                    />
                  )}
                  {!item.initialChatGPTResponse &&
                    !item.initialGeminiResponse &&
                    !item.initialClaudeResponse && (
                      <Text>No initial responses available.</Text>
                    )}
                </Stack>
              )}
              {index === 1 &&
                (item.memoryData && item.memoryData.length > 0 ? (
                  <Stack>
                    {item.memoryData.map((memory, idx) => (
                      <Box
                        key={memory._id}
                        borderLeft="1px solid lightgray"
                        borderRadius="lg"
                        p={3}
                        mb={2}
                      >
                        <Heading fontSize="sm" mb={2}>
                          Memory Item {idx + 1}
                        </Heading>
                        <Stack spaceX={2}>
                          <DetailItem
                            label="Created At"
                            value={format(new Date(memory.createdAt), "PPPP p")}
                          />
                          <DetailItem
                            label="Summary"
                            value={<CodeBlock code={memory.summary} />}
                          />
                          <DetailItem
                            label="Response"
                            value={<CodeBlock code={memory.response} />}
                          />
                          <Box>
                            <Text
                              my={2}
                              fontWeight="bold"
                              fontSize="sm"
                              color="gray.600"
                            >
                              Keywords
                            </Text>
                            <Wrap>
                              {memory.keywords.map((keyword) => (
                                <InternalTag key={keyword} label={keyword} />
                              ))}
                            </Wrap>
                          </Box>
                          <Box my={2}>
                            <Text
                              fontWeight="bold"
                              fontSize="sm"
                              color="gray.600"
                            >
                              Roles
                            </Text>
                            <Wrap>
                              {memory.roles.map((role) => (
                                <InternalTag key={role} label={role} />
                              ))}
                            </Wrap>
                          </Box>
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Text color="gray.500">No memory data available.</Text>
                ))}
              {index === 2 &&
                (item.initialSynthesisUsingChatGpt ? (
                  <ResponseDetail
                    title="Initial Synthesis Using ChatGPT"
                    data={item.initialSynthesisUsingChatGpt}
                  />
                ) : (
                  <Text color="gray.500">
                    No initial synthesis data available.
                  </Text>
                ))}
              {index === 3 &&
                (item.reround1ChatGPTResponse ||
                item.reround1ClaudeResponse ||
                item.reround1GeminiResponse ? (
                  <Stack>
                    {item.reround1ChatGPTResponse && (
                      <ResponseDetail
                        title="Reround ChatGPT Response"
                        data={item.reround1ChatGPTResponse}
                      />
                    )}
                    {item.reround1ClaudeResponse && (
                      <ResponseDetail
                        title="Reround Claude Response"
                        data={item.reround1ClaudeResponse}
                      />
                    )}
                    {item.reround1GeminiResponse && (
                      <ResponseDetail
                        title="Reround Gemini Response"
                        data={item.reround1GeminiResponse}
                      />
                    )}
                  </Stack>
                ) : (
                  <Text color="gray.500">No Reround responses available.</Text>
                ))}
              {index === 4 &&
                (item.refinedResponseFromChatGpt ? (
                  <ResponseDetail
                    title="Refined Response From ChatGPT"
                    data={item.refinedResponseFromChatGpt}
                  />
                ) : (
                  <Text color="gray.500">No refined response available.</Text>
                ))}
            </Box>
          )}
        </Box>
      ))}
    </Stack>
  );
};

export default DetailedView;
