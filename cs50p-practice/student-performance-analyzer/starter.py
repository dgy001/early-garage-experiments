"""Student Performance Analyzer — complete three tasks.

Run: python starter.py
Test: python test.py
"""

STUDENTS = [
    ("Charlie", 78),
    ("Bob", 52),
    ("Alice", 85),
    ("Emma", 43),
    ("David", 96),
]


def rank_students(students):
    """Return (name, score) tuples sorted by score, highest first."""
    # TODO 1: Use sorted() with key=lambda and reverse=True.
    return sorted(students,key=lambda x: -x[1]) #No reverse hhh :)))


def find_at_risk(students):
    """Return a list of names for students with scores below 60."""
    # TODO 2: Use a for loop, an if statement, and append().
    
    new_scores = []
    for i in range(len(students)):
        if (students[i][1]<60): new_scores.append(students[i][0])
    return new_scores

            


def add_bonus(scores):
    """Return a NEW list with 5 points added to each score."""
    # TODO 3: Use list(), map(), and lambda.
    return list(map(lambda x:x+5,scores))



if __name__ == "__main__":
    print("Ranking:", rank_students(STUDENTS))
    print("At-risk students:", find_at_risk(STUDENTS))
    scores = [student[1] for student in STUDENTS]
    print("Scores with bonus:", add_bonus(scores))
