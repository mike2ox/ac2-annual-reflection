'use client';

import { useEffect } from 'react';

export default function ClientRuntime() {
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await import('../legacy/xlsx.js');
        if (mounted) await import('../legacy/app.js');
      } catch (error) {
        console.error('기년회 화면을 불러오지 못했습니다.', error);
        if (mounted) document.getElementById('app').textContent = '화면을 불러오지 못했어요. 새로고침해 주세요.';
      }
    })();
    return () => { mounted = false; };
  }, []);

  return null;
}
