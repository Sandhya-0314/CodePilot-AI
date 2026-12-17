
# Python Exceptions and Debugging Guide

## 1. NameError

A NameError occurs when Python tries to access a variable or function name that has not been defined.

Example:

    print(username)

If username was never defined, Python raises a NameError.

Solution:
Define the variable before using it.

    username = "Sandhya"
    print(username)

## 2. TypeError

A TypeError occurs when an operation or function is applied to an incompatible data type.

Example:

    age = "20" + 5

The string and integer cannot be directly added.

Solution:

    age = int("20") + 5

## 3. IndexError

An IndexError occurs when a sequence is accessed using an index outside its valid range.

Example:

    numbers = [10, 20, 30]
    print(numbers[5])

The valid indexes are 0, 1 and 2.

Solution:

    print(numbers[2])

## 4. KeyError

A KeyError occurs when a dictionary is accessed using a key that does not exist.

Example:

    student = {"name": "Ram"}
    print(student["age"])

Solution:

    print(student.get("age"))

The get() method returns None when the key is missing, unless a default value is provided.

## 5. ZeroDivisionError

A ZeroDivisionError occurs when a number is divided by zero.

Example:

    result = 10 / 0

Solution:

    divisor = 0

    if divisor != 0:
        result = 10 / divisor
    else:
        print("Cannot divide by zero")

## 6. AttributeError

An AttributeError occurs when an object does not have the requested attribute or method.

Example:

    number = 10
    number.append(5)

Integers do not have an append() method.

Solution:

    numbers = [10]
    numbers.append(5)

## 7. SyntaxError

A SyntaxError occurs when Python code does not follow the language's syntax rules.

Example:

    print("Hello"

Solution:

    print("Hello")

## 8. IndentationError

An IndentationError occurs when Python code has incorrect indentation.

Example:

    def greet():
    print("Hello")

Solution:

    def greet():
        print("Hello")

## 9. NameError caused by incorrect capitalization

Python is case-sensitive.

Example:

    PRINT("Hello")

The built-in function is print(), not PRINT().

Solution:

    print("Hello")

## 10. Debugging Best Practices

1. Read the complete error message.
2. Identify the exception type.
3. Check the line number.
4. Inspect variable names and data types.
5. Verify indexes and dictionary keys.
6. Reproduce the error with a small example.
7. Test the correction before accepting it.
