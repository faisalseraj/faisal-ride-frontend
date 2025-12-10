"use client";

import { Button, ButtonGroup, Stack } from "@chakra-ui/react";
import React, { useState } from "react";
import { coy, dracula } from "react-syntax-highlighter/dist/esm/styles/prism";

import DetailedView from "./DetailedView";
import { IChatRawResponses } from "@/app/_services/AI";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";

const CodeBlock = ({
  code,
}: {
  code: string;
}) => {
  const [language, setLanguage] = useState("plaintext");
  return (
    <Stack>
      {/* <ButtonGroup alignSelf={"flex-end"}>
        {["plaintext", "javascript", "html", "css", "python"].map(
          (lang, index) => (
            <Button
              key={index}
              variant="solid"
              size="sm"
              onClick={() => setLanguage(lang)}
              transition="all 0.2s"
              textTransform="capitalize"
              bg={language === lang ? "blue.500" : "gray.100"}
              color={language === lang ? "white" : "black"}
              border={
                language === lang ? "2px solid blue.700" : "1px solid gray.300"
              }
              _hover={{
                transform: "scale(1.1)",
                bg: "blue.600",
                color: "white",
              }}
              px={2}
            >
              {lang}
            </Button>
          )
        )}
      </ButtonGroup> */}
      <SyntaxHighlighter
        wrapLongLines={true}
        lineProps={{ whiteSpace: "pre" } as any}
        codeTagProps={{ whiteSpace: "pre", padding: "8px" } as any}
        language={language}
        style={dracula}
      >
        {code}
      </SyntaxHighlighter>
    </Stack>
  );
};

export default CodeBlock;
