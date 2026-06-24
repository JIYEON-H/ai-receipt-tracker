type SelectOption = {
  value: string
  label: string
}

type ReceiptMonthSelectorProps = {
  selectedYear: string
  selectedMonth: string
  onYearChange: (year: string) => void
  onMonthChange: (month: string) => void
  disabled?: boolean
}

const monthOptions: SelectOption[] = Array.from({ length: 12 }, (_, index) => {
  const month = String(index + 1).padStart(2, '0')

  return {
    value: month,
    label: month,
  }
})

function ReceiptMonthSelector({
  selectedYear,
  selectedMonth,
  onYearChange,
  onMonthChange,
  disabled = false,
}: ReceiptMonthSelectorProps) {
  const currentYear = new Date().getFullYear()
  const yearOptions: SelectOption[] = Array.from({ length: 3 }, (_, index) => {
    const year = String(currentYear - index)

    return {
      value: year,
      label: year,
    }
  })

  return (
    <div className="date-selectors">
      <label>
        <span>Year</span>
        <select
          value={selectedYear}
          onChange={(e) => onYearChange(e.target.value)}
          disabled={disabled}
        >
          {yearOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Month</span>
        <select
          value={selectedMonth}
          onChange={(e) => onMonthChange(e.target.value)}
          disabled={disabled}
        >
          {monthOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

export default ReceiptMonthSelector
