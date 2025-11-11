'use client'
import { ChangeEvent, forwardRef, KeyboardEvent, useEffect, useRef, useState } from "react";
import styles from "./page.module.css";
import { words } from "./words";

type Status = 'correct' | 'almost' | 'wrong'


const validateInput = (input: string, cword: string): Status[] => {
  const inputArr = input.toLowerCase().split('');
  const wordArr = cword.toLowerCase().split('');

  const status: Status[] = [];

  for (const [index, char] of inputArr.entries()) {
    if (char === wordArr[index]) {
      status[index] = 'correct'
    }
    if (char !== wordArr[index] && wordArr.includes(char)) {
      status[index] = 'almost'
    }
    if (!wordArr.includes(char)) {
      status[index] = 'wrong'
    }
  }

  console.log(status);

  return status;
}
const translateStatusToCSS = (status: Status) => {
  switch(status) {
    case 'correct': 
      return styles.wordleInputCorrect;
    case 'almost':
      return styles.wordleInputAlmost;
    case 'wrong':
      return styles.wordleInputWrong;
    default:
      return '';
  }
}

// ================ INPUT FIELD ==================
type InputFieldProps = {
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  status: Status;
  disabled: boolean;
};
const InputField = forwardRef<HTMLInputElement, InputFieldProps>(({ onChange, onKeyDown, status, disabled}, ref) => {
  return (
    <input
      disabled={disabled}
      ref={ref}
      maxLength={1}
      className={`${styles.wordleInput} ${translateStatusToCSS(status)}`}
      onChange={onChange}
      onKeyDown={onKeyDown}
    />
  );
});
InputField.displayName = "InputField";
// ================ INPUT FIELD ==================


// ================ WORLDE INPUT ==================
type WordleInputProps = { len: number, onFilled: (word: string) => Status[] }

const WordleInput = forwardRef<HTMLDivElement, WordleInputProps>(({len, onFilled}, ref) => {

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [status, setStatus] = useState<Status[]>([]);
  const [disabled, setDisabled] = useState(false);
  const word: string[] = [];

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, [])

  const handleChange = (index: number) => (e: ChangeEvent<HTMLInputElement>) => {
    const newValue = e.currentTarget.value;

     if (index < len - 1 && newValue) {
      inputRefs.current[index + 1]?.focus();
    }

    word[index] = newValue;

    // if we filled the word
    if (index == len - 1 && newValue) {
      const status: Status[] = onFilled(word.join(''));
      setStatus(status);
      setDisabled(true);
    }
  }

  const handleKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      const currentInput = inputRefs.current[i];
      
      // If current input is empty, move to previous input
      if (!currentInput?.value && i > 0) {
        inputRefs.current[i - 1]?.focus();
      }
    }
  };

  return (
    <div
      ref={(el) => {
        containerRef.current = el;
        if (typeof ref === "function") {
          ref(el);
        } else if (ref) {
          ref.current = el;
        }
      }}
      tabIndex={0}
      className={styles.wordleInputContainer}
      onFocus={(e) => {
        // Only focus first input if focus came from outside the container
        if (!containerRef.current?.contains(e.relatedTarget as Node)) {
          inputRefs.current[0]?.focus();
        }
      }}
    >
      {Array.from({ length: len }, (_, i) => (
        <InputField
          key={i}
          disabled={disabled}
          status={status[i]}
          onChange={handleChange(i)}
          onKeyDown={handleKeyDown(i)}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
        />
      ))}
    </div>
  );
})
WordleInput.displayName = 'WordleInput';
// ================ WORLDE INPUT ==================



export default function Home() {

  const [word, setWord] = useState<string>('');
  const inputRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [guess, setCurrentGuess] = useState(0);

  useEffect(() => {
    Promise.resolve().then(() => {
      const chosen = words[Math.floor(Math.random() * words.length)];
      setWord(chosen);
      console.log(`Word is: ${chosen}`)

      inputRefs.current[0]?.focus();
    })
  }, [])

  const handleInputFilled = (input: string) => {
    console.log(input.toLowerCase() === word.toLowerCase());
    const status = validateInput(input, word);

    // move to next input
    const nextGuess = guess + 1;
    console.log(inputRefs.current.length, nextGuess, guess)
    if (nextGuess <= inputRefs.current.length) {
      inputRefs.current[nextGuess]?.focus();
      setCurrentGuess(nextGuess);
    }

    return status;
  }

  return (
    <div className={styles.container}>
      {Array.from({ length: 5 }, (_, i) => {
        return (
          <WordleInput
            key={i}
            len={5}
            onFilled={handleInputFilled}
            ref={(el) => {
              inputRefs.current[i] = el;
            }}
          />
        );
      })}
    </div>
  );
}
