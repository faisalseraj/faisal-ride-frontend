// Disable console logs when not in LOCAL mode
if (process.env.NEXT_PUBLIC_SERVER_TYPE !== 'LOCAL') {
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
  console.info = () => {};
  console.debug = () => {};
  console.trace = () => {};
}

export {};
