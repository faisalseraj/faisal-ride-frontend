import React, { useEffect, useRef } from "react";

import { Box } from "@chakra-ui/react";

function ScrollingDiv({ children }: any) {
  const divRef = useRef(null);

  useEffect(() => {
    console.log((divRef.current as any).scrollHeight, "hereeeeeee");
    setTimeout(() => {
      if (divRef.current) {
        (divRef.current as any).scrollTop = (
          divRef.current as any
        ).scrollHeight;
      }
    }, 500);
  }, [children]); // Scroll whenever 'content' prop changes

  return (
    <Box
      ref={divRef}
      //   style={{
      //     // height: "200px",
      //     overflowY: "auto",
      //   }}

      height="calc(100vh - 300px)"
      overflowY="scroll"
      borderWidth={1}
      borderRadius="md"
      p={2}
    >
      {children}
    </Box>
  );
}

export function useScrollToLastMessage(activeChat:any) {
    const containerRef = useRef(null);
    const lastMessageRef = useRef(null);
  
    useEffect(() => {
      if (lastMessageRef.current && containerRef.current) {
        (lastMessageRef.current as any).scrollIntoView({
          behavior: "smooth",
          block: "start", // Scroll to the end of the element
        //   inline: "nearest",
        //   offset: {
        //     top: 200, // Add 200px to the scroll to make sure the last message is visible
        //   },
        });
      }
    }, [lastMessageRef.current, activeChat]); // Run when lastMessageRef changes
  
    return { containerRef, lastMessageRef };
  }

export default ScrollingDiv;
