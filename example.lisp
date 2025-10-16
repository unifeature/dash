(if (let ( (t1 (assert (= (+ 1 2 3) 6)))
           (t2 (assert (= (* 8 8)  64)))
         )
         (every (list t1 t2) Boolean)
    )
    "SUCCESS! All tests passed."
    "Something went wrong!")