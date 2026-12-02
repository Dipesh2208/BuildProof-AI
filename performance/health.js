import { check, sleep } from 'k6';
import http from 'k6/http';

const latency = ['p(50)<=50', 'p(88)<=100', 'p(95)<=150'];

export const options = {
  vus: 5,
  duration: '15s',
  summaryTrendStats: ['count', 'p(50)', 'p(88)', 'p(95)', 'max'],
  thresholds: {
    'http_req_duration{endpoint:live}': latency,
    'http_req_duration{endpoint:ready}': latency,
    'http_reqs{endpoint:live}': ['count>=50'],
    'http_reqs{endpoint:ready}': ['count>=50'],
    http_req_failed: ['rate==0'],
    checks: ['rate==1'],
  },
};

export default function () {
  for (const endpoint of ['live', 'ready']) {
    const response = http.get(`http://api:3000/health/${endpoint}`, {
      tags: { endpoint },
      timeout: '2s',
      redirects: 0,
    });
    check(response, {
      [`${endpoint} returns 200`]: (result) => result.status === 200,
    });
  }
  sleep(0.1);
}
