import { useLayoutEffect, useMemo, useState } from "react";
import { currentDay } from "./brasilia-day";
import { payrollView, type PayrollView } from "./payroll-view";

export interface PayrollYear extends PayrollView {
  /** Works with last year's values, or goes back to today's. */
  chooseLastYear: (isChosen: boolean) => void;
}

/**
 * The minimum wage and the INSS table for today, so that a page changes over by itself on the day a
 * new one comes into force, whenever it was built.
 *
 * The first render uses the day of the build, because hydration compares it with the prerendered
 * HTML. The clock is read after mounting, before the browser paints. The choice of last year is not
 * saved: who comes back weeks later expects today's values.
 */
export function usePayrollYear(): PayrollYear {
  const [day, setDay] = useState(__BUILD_DAY__);
  const [wantsLastYear, chooseLastYear] = useState(false);
  useLayoutEffect(() => {
    const readClock = () => setDay(currentDay());
    readClock();
    // A phone keeps a tab for days, and the year may turn in between.
    document.addEventListener("visibilitychange", readClock);
    return () => document.removeEventListener("visibilitychange", readClock);
  }, []);

  const view = useMemo(() => payrollView(day, wantsLastYear), [day, wantsLastYear]);
  return { ...view, chooseLastYear };
}
