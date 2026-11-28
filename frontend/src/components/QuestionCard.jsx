import { ChevronRight } from 'lucide-react'

const PHQ9_OPTIONS = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Several days' },
  { value: 2, label: 'More than half the days' },
  { value: 3, label: 'Nearly every day' }
]

function QuestionCard({ 
  question, 
  questionNumber, 
  totalQuestions, 
  selectedAnswer, 
  onSelectAnswer,
  onNext,
  isRecording = false,
  disabled = false
}) {
  return (
    <div className="card max-w-2xl mx-auto animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm font-medium text-primary-600 bg-primary-100 px-3 py-1 rounded-full">
          Question {questionNumber} of {totalQuestions}
        </span>
        {isRecording && (
          <span className="flex items-center gap-2 text-sm text-green-600">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Analyzing emotions...
          </span>
        )}
      </div>
      
      <div className="mb-2">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary-600 transition-all duration-500"
            style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
          />
        </div>
      </div>
      
      <div className="my-8">
        <p className="text-sm text-gray-500 mb-2">
          Over the last 2 weeks, how often have you been bothered by:
        </p>
        <h2 className="text-xl font-semibold text-gray-800">
          {question.text}
        </h2>
      </div>
      
      <div className="space-y-3 mb-8">
        {PHQ9_OPTIONS.map((option) => (
          <button
            key={option.value}
            onClick={() => onSelectAnswer(option.value)}
            disabled={disabled}
            className={`question-option ${
              selectedAnswer === option.value ? 'selected' : 'border-gray-200'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                selectedAnswer === option.value 
                  ? 'border-primary-600 bg-primary-600' 
                  : 'border-gray-300'
              }`}>
                {selectedAnswer === option.value && (
                  <div className="w-2 h-2 bg-white rounded-full" />
                )}
              </div>
              <span className="font-medium">{option.label}</span>
            </div>
          </button>
        ))}
      </div>
      
      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={selectedAnswer === null || disabled}
          className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {questionNumber === totalQuestions ? 'Complete Assessment' : 'Next Question'}
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}

export default QuestionCard
