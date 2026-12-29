; Highlights for tree-sitter-structured-text (IEC 61131-3 Structured Text),
; using nvim-treesitter's capture names. The grammar names every keyword by
; its lower-case spelling, however the code writes it.
; Later patterns take precedence over earlier ones.

(identifier) @variable

(comment) @comment @spell

(pragma) @attribute

; Program units
[
  "program"
  "end_program"
  "function"
  "end_function"
  "function_block"
  "end_function_block"
  "test_function_block"
  "end_test_function_block"
  "method"
  "end_method"
  "action"
  "end_action"
] @keyword.function

[
  "property"
  "end_property"
  "get"
  "end_get"
  "set"
  "end_set"
  "namespace"
  "end_namespace"
  "configuration"
  "end_configuration"
  "resource"
  "end_resource"
  "task"
  "on"
  "with"
  "extends"
  "implements"
] @keyword

[
  "type"
  "end_type"
  "struct"
  "end_struct"
  "union"
  "end_union"
  "class"
  "end_class"
  "interface"
  "end_interface"
] @keyword.type

"using" @keyword.import

; Variable sections
[
  "var"
  "var_input"
  "var_output"
  "var_in_out"
  "var_temp"
  "var_static"
  "var_global"
  "var_external"
  "var_inst"
  "end_var"
  "at"
  "array"
  "of"
  "pointer"
  "reference"
  "ref_to"
  "to"
] @keyword

[
  "constant"
  "retain"
  "non_retain"
  "persistent"
  "public"
  "private"
  "protected"
  "internal"
  "final"
  "abstract"
  "override"
] @keyword.modifier

; Statements
[
  "if"
  "then"
  "elsif"
  "else"
  "end_if"
  "case"
  "end_case"
] @keyword.conditional

(case_statement
  "of" @keyword.conditional)

[
  "for"
  "by"
  "do"
  "end_for"
  "while"
  "end_while"
  "repeat"
  "until"
  "end_repeat"
  (exit)
  (continue)
] @keyword.repeat

(for_statement
  "to" @keyword.repeat)

"return" @keyword.return

; Operators
[
  "and"
  "and_then"
  "or"
  "or_else"
  "xor"
  "not"
  "mod"
] @keyword.operator

[
  ":="
  "ref="
  "s="
  "r="
  "=>"
  "+"
  "-"
  "*"
  "**"
  "/"
  "&"
  "^"
  "="
  "<>"
  "<"
  "<="
  ">"
  ">="
  ".."
] @operator

; Literals
[
  (true)
  (false)
] @boolean

[
  (integer_literal)
  (bit_selector)
  (time_literal)
  (date_literal)
  (time_of_day_literal)
  (date_and_time_literal)
] @number

(float_literal) @number.float

(string_literal) @string

(literal_type) @type.builtin

; Hardware addresses, such as %IX0.0
(direct_address) @constant.builtin

[
  (this)
  (super)
] @variable.builtin

; Types
(type_name
  (identifier) @type)

(type_name
  (qualified_type_name
    (identifier) @type))

(sized_type
  name: (identifier) @type)

(sized_type
  name: (qualified_type_name
    (identifier) @type))

(enum_definition
  base: (identifier) @type)

(resource_declaration
  type: (identifier) @type)

(program_configuration
  type: (identifier) @type)

(extends_clause
  (identifier) @type)

(extends_clause
  (qualified_type_name
    (identifier) @type))

(implements_clause
  (identifier) @type)

(implements_clause
  (qualified_type_name
    (identifier) @type))

((type_name
  (identifier) @type.builtin)
  (#match? @type.builtin "^(ANY(_[A-Z]+)?|BOOL|BIT|BYTE|L?D?WORD|[SDL]?INT|U[SDL]?INT|L?REAL|W?STRING|W?CHAR|L?TIME|L?DATE|L?TOD|L?DT|(L?TIME_OF_DAY|L?DATE_AND_TIME)|any(_[a-z]+)?|bool|bit|byte|l?d?word|[sdl]?int|u[sdl]?int|l?real|w?string|w?char|l?time|l?date|l?tod|l?dt|(l?time_of_day|l?date_and_time))$"))

((sized_type
  name: (identifier) @type.builtin)
  (#match? @type.builtin "^(W?STRING|[SDL]?INT|U[SDL]?INT|w?string|[sdl]?int|u[sdl]?int)$"))

((enum_definition
  base: (identifier) @type.builtin)
  (#match? @type.builtin "^(BYTE|[DL]?WORD|[SDL]?INT|U[SDL]?INT|byte|[dl]?word|[sdl]?int|u[sdl]?int)$"))

; Declared names
(program_declaration
  name: (identifier) @function)

(function_declaration
  name: (identifier) @function)

(method_declaration
  name: (identifier) @function.method)

(action_declaration
  name: (identifier) @function.method)

(function_block_declaration
  name: (identifier) @type)

(test_function_block_declaration
  name: (identifier) @type)

(class_declaration
  name: (identifier) @type)

(interface_declaration
  name: (identifier) @type)

(type_definition
  name: (identifier) @type.definition)

(property_declaration
  name: (identifier) @property)

(namespace_declaration
  name: (_) @module)

(using_directive
  name: (_) @module)

(struct_field
  name: (identifier) @variable.member)

(union_field
  name: (identifier) @variable.member)

(structure_element_initializer
  name: (identifier) @variable.member)

(enum_member
  name: (identifier) @constant)

[
  (var_input
    (variable_declaration
      name: (identifier) @variable.parameter))
  (var_output
    (variable_declaration
      name: (identifier) @variable.parameter))
  (var_in_out
    (variable_declaration
      name: (identifier) @variable.parameter))
]

(task_parameter
  name: (identifier) @variable.parameter)

; Members and enumeration values
(qualified_identifier
  "."
  (identifier) @variable.member)

(case_label_single
  (identifier) @constant)

(enum_literal
  type: (identifier) @type
  "#" @punctuation.special
  value: (identifier) @constant)

; Calls
(param_assignment
  (identifier) @variable.parameter
  .
  [
    ":="
    "=>"
  ])

(function_call
  name: (identifier) @function.call)

(fb_invocation
  .
  (identifier) @function.call)

(function_call
  name: (qualified_identifier
    (identifier) @function.method.call .))

(fb_invocation
  .
  (qualified_identifier
    (identifier) @function.method.call .))

; Type conversions and standard functions
((function_call
  name: (identifier) @function.builtin)
  (#match? @function.builtin "^([A-Z]+_TO_[A-Z_]+|TO_[A-Z]+|ABS|SQRT|LN|LOG|EXP|EXPT|SIN|COS|TAN|ASIN|ACOS|ATAN|ATAN2|TRUNC|ROUND|ADD|SUB|MUL|DIV|MOVE|SHL|SHR|ROL|ROR|SEL|MAX|MIN|LIMIT|MUX|LEN|LEFT|RIGHT|MID|CONCAT|INSERT|DELETE|REPLACE|FIND|ADR|SIZEOF|REF|__[A-Z]+)$"))

; Reserved words read as names, because an excerpt lacks the line that opens
; their statement
((identifier) @keyword.conditional
  (#match? @keyword.conditional "^(THEN|ELSIF|ELSE|END_IF|END_CASE|then|elsif|else|end_if|end_case)$"))

((identifier) @keyword.repeat
  (#match? @keyword.repeat "^(DO|UNTIL|END_FOR|END_WHILE|END_REPEAT|do|until|end_for|end_while|end_repeat)$"))

; Punctuation
[
  "("
  ")"
  "["
  "]"
] @punctuation.bracket

[
  ","
  ";"
  ":"
  "."
] @punctuation.delimiter
