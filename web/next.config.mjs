// /book was a second booking screen; its links now open Pick a time
export default {
  async redirects() {
    return [{ source: '/book', destination: '/schedule', permanent: false }];
  },
};
