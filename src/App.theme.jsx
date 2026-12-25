import {
  Heading,
  ListItem,
  Text,
  UnorderedList,
} from "@chakra-ui/react";
import { CodeFence } from "./components/Code/Code.jsx";
import { InlineCode } from "./components/QuestionText/QuestionText.jsx";

export const newTheme = {
  p: (props) => <Text mb={2} lineHeight="1.6" {...props} />,
  ul: (props) => <UnorderedList pl={6} spacing={2} {...props} />,
  ol: (props) => <UnorderedList as="ol" pl={6} spacing={2} {...props} />,
  li: (props) => <ListItem mb={1} {...props} />,
  h1: (props) => <Heading as="h4" mt={6} size="md" {...props} />,
  h2: (props) => <Heading as="h4" mt={6} size="md" {...props} />,
  h3: (props) => <Heading as="h4" mt={6} size="md" {...props} />,
  code: ({ inline, className, children }) =>
    inline ? (
      <InlineCode>{children}</InlineCode>
    ) : (
      <CodeFence code={children} language={/language-(\w+)/.exec(className || "")?.[1]} />
    ),
};
